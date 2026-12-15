import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';

import prisma from '../src/config/prisma.js';
import {
  PERMISSION_CATALOG,
  DEFAULT_ROLES,
  mapRoleSlugToLegacyEnum,
} from '../src/config/permissions.js';
import {
  normalizeJurisdictionInput,
  getUserJurisdiction,
  userCanAccessTaluka,
  userCanAccessParcel,
  buildParcelJurisdictionWhere,
  getJurisdictionCacheKey,
  resetRbacInitState,
} from '../src/services/rbacService.js';
import {
  createUser,
  updateUser,
  approveUser,
} from '../src/controllers/rbacController.js';

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

describe('Jurisdiction Mapping & RBAC Helpers', () => {
  it('normalizeJurisdictionInput clears all sub-district fields for DISTRICT scope', () => {
    const res = normalizeJurisdictionInput({
      scope: 'DISTRICT',
      subdivision: 'Warora',
      taluka: 'Warora',
      assignedTalukas: ['Warora', 'Bhadravati'],
      assignedCircles: ['Shegaon'],
      assignedVillages: ['Aamdi'],
    });
    assert.deepEqual(res, {
      subdivision: null,
      taluka: null,
      assignedTalukas: [],
      assignedCircles: [],
      assignedVillages: [],
    });
  });

  it('normalizeJurisdictionInput expands SUBDIVISION talukas when assignedTalukas is omitted', () => {
    const res = normalizeJurisdictionInput({
      scope: 'SUBDIVISION',
      subdivision: 'warora',
      assignedTalukas: [],
      assignedCircles: [],
      assignedVillages: [],
    });
    assert.equal(res.subdivision, 'warora');
    assert.deepEqual(res.assignedTalukas, ['Warora', 'Bhadravati']);
    assert.equal(res.taluka, 'Warora');
  });

  it('normalizeJurisdictionInput trims and deduplicates talukas, circles, and villages', () => {
    const res = normalizeJurisdictionInput({
      scope: 'VILLAGE',
      assignedTalukas: [' Warora ', 'Warora', 'Chimur', ''],
      assignedCircles: [' Shegaon ', 'Shegaon'],
      assignedVillages: [' Aamdi ', 'Aamdi', 'Borgaon'],
    });
    assert.deepEqual(res.assignedTalukas, ['Warora', 'Chimur']);
    assert.equal(res.taluka, 'Warora');
    assert.deepEqual(res.assignedCircles, ['Shegaon']);
    assert.deepEqual(res.assignedVillages, ['Aamdi', 'Borgaon']);
  });

  it('mapRoleSlugToLegacyEnum maps dynamic slugs and falls back cleanly', () => {
    assert.equal(mapRoleSlugToLegacyEnum('superadmin'), 'COLLECTOR');
    assert.equal(mapRoleSlugToLegacyEnum('sdo'), 'SDO');
    assert.equal(mapRoleSlugToLegacyEnum('officer'), 'TEHSILDAR');
    assert.equal(mapRoleSlugToLegacyEnum('circle_officer'), 'CIRCLE_OFFICER');
    assert.equal(mapRoleSlugToLegacyEnum('talathi'), 'TALATHI');
    assert.equal(mapRoleSlugToLegacyEnum('viewer'), 'CITIZEN');
    assert.equal(mapRoleSlugToLegacyEnum('custom_role', 'SDO'), 'SDO');
  });

  it('getUserJurisdiction & userCanAccessParcel enforce Taluka + Circle + Village hierarchy', () => {
    const superadmin = { isWildcard: true, jurisdictionScope: 'DISTRICT' };
    assert.equal(getUserJurisdiction(superadmin).isDistrictWide, true);
    assert.equal(userCanAccessParcel(superadmin, { taluka: 'Rajura', revenueCircle: 'X', villageName: 'Y' }), true);
    assert.equal(buildParcelJurisdictionWhere(superadmin), null);

    const circleOfficer = {
      isWildcard: false,
      jurisdictionScope: 'CIRCLE',
      permissions: ['parcel.view'],
      assignedTalukas: ['Warora'],
      assignedCircles: ['Shegaon'],
      assignedVillages: [],
    };
    assert.equal(userCanAccessTaluka(circleOfficer, 'warora'), true);
    assert.equal(userCanAccessTaluka(circleOfficer, 'Rajura'), false);
    assert.equal(
      userCanAccessParcel(circleOfficer, { taluka: 'Warora', revenueCircle: 'Shegaon', villageName: 'Aamdi' }),
      true
    );
    assert.equal(
      userCanAccessParcel(circleOfficer, { taluka: 'Warora', revenueCircle: 'OtherCircle', villageName: 'Aamdi' }),
      false
    );

    const talathi = {
      isWildcard: false,
      jurisdictionScope: 'VILLAGE',
      permissions: ['parcel.view'],
      assignedTalukas: ['Korpana'],
      assignedCircles: [],
      assignedVillages: ['Koradi'],
    };
    assert.equal(
      userCanAccessParcel(talathi, { taluka: 'Korpana', villageName: 'Koradi', villageCode: '042' }),
      true
    );
    assert.equal(
      userCanAccessParcel(talathi, { taluka: 'Korpana', villageName: 'Gadchandur', villageCode: '043' }),
      false
    );
    const whereClause = buildParcelJurisdictionWhere(talathi);
    assert.ok(whereClause && Array.isArray(whereClause.AND));
    assert.equal(whereClause.AND.length, 2);
    assert.equal(getJurisdictionCacheKey(talathi), 'T:Korpana|C:|V:Koradi');
  });
});

describe('Superadmin Officer Mapping & Approval Controllers', () => {
  const originals = {};
  const seededPermissions = PERMISSION_CATALOG.map((p, idx) => ({ id: `perm-${idx}`, ...p }));
  const seededRoles = DEFAULT_ROLES.map((r, idx) => ({
    id: `role-${r.slug}`,
    ...r,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }));

  beforeEach(() => {
    resetRbacInitState();

    originals.permFindMany = prisma.permission.findMany;
    originals.roleFindMany = prisma.role.findMany;
    originals.roleFindUnique = prisma.role.findUnique;
    originals.userFindMany = prisma.user.findMany;
    originals.userFindUnique = prisma.user.findUnique;
    originals.userFindFirst = prisma.user.findFirst;
    originals.userCreate = prisma.user.create;
    originals.userUpdate = prisma.user.update;
    originals.userCount = prisma.user.count;
    originals.transaction = prisma.$transaction;
    originals.auditCreate = prisma.auditLog.create;

    prisma.permission.findMany = async () => seededPermissions;
    prisma.role.findMany = async () => seededRoles;
    prisma.user.findMany = async () => [];
    prisma.auditLog.create = async () => ({ id: 'audit-1' });
  });

  afterEach(() => {
    prisma.permission.findMany = originals.permFindMany;
    prisma.role.findMany = originals.roleFindMany;
    prisma.role.findUnique = originals.roleFindUnique;
    prisma.user.findMany = originals.userFindMany;
    prisma.user.findUnique = originals.userFindUnique;
    prisma.user.findFirst = originals.userFindFirst;
    prisma.user.create = originals.userCreate;
    prisma.user.update = originals.userUpdate;
    prisma.user.count = originals.userCount;
    prisma.$transaction = originals.transaction;
    prisma.auditLog.create = originals.auditCreate;
    resetRbacInitState();
  });

  it('blocks non-Superadmin from creating an officer with jurisdiction mappings', async () => {
    prisma.user.findUnique = async () => null;
    prisma.role.findUnique = async ({ where }) => seededRoles.find((r) => r.id === where.id) || null;

    const req = {
      user: { id: 'admin-1', isWildcard: false, hierarchyLevel: 80, permissions: ['user.manage'] },
      body: {
        fullName: 'Test Officer',
        email: 'officer@chanda.gov.in',
        password: 'password123',
        roleId: 'role-officer',
        assignedTalukas: ['Warora'],
      },
      headers: {},
      ip: '127.0.0.1',
    };
    const res = createMockRes();
    await createUser(req, res);

    assert.equal(res.statusCode, 403);
    assert.equal(res.body.success, false);
  });

  it('allows Superadmin to update officer jurisdiction, increments tokenVersion, and clears fields for DISTRICT role', async () => {
    const existingOfficer = {
      id: 'user-1',
      fullName: 'Tehsildar Warora',
      email: 'teh@chanda.gov.in',
      mobile: '9876543210',
      role: 'TEHSILDAR',
      roleId: 'role-officer',
      tokenVersion: 3,
      taluka: 'Warora',
      subdivision: null,
      assignedTalukas: ['Warora'],
      assignedCircles: ['Shegaon'],
      assignedVillages: ['Aamdi'],
      designation: 'Tehsildar',
      isActive: true,
      approvalStatus: 'APPROVED',
      roleRef: {
        ...seededRoles.find((r) => r.slug === 'officer'),
        rolePermissions: [],
      },
      permissionOverrides: [],
    };

    let capturedUpdateData = null;
    let callCount = 0;

    prisma.user.findUnique = async () => {
      callCount += 1;
      if (callCount === 1) return existingOfficer;
      return {
        ...existingOfficer,
        ...capturedUpdateData,
        roleRef: {
          ...seededRoles.find((r) => r.id === (capturedUpdateData?.roleId || existingOfficer.roleId)),
          rolePermissions: [],
        },
      };
    };
    prisma.role.findUnique = async ({ where }) => seededRoles.find((r) => r.id === where.id) || null;
    prisma.user.update = (args) => {
      capturedUpdateData = args.data;
      return Promise.resolve({ ...existingOfficer, ...args.data });
    };
    prisma.$transaction = async (ops) => Promise.all(ops);

    // 1. Update to new Talukas, Circles & Villages
    const req1 = {
      params: { id: 'user-1' },
      user: { id: 'super-1', isWildcard: true, hierarchyLevel: 100 },
      body: {
        assignedTalukas: ['Rajura', 'Korpana'],
        assignedCircles: ['Gadchandur'],
        assignedVillages: ['Koradi'],
      },
      headers: {},
      ip: '127.0.0.1',
    };
    const res1 = createMockRes();
    await updateUser(req1, res1);

    assert.equal(res1.statusCode, 200);
    assert.equal(res1.body.success, true);
    assert.deepEqual(capturedUpdateData.assignedTalukas, ['Rajura', 'Korpana']);
    assert.equal(capturedUpdateData.taluka, 'Rajura');
    assert.deepEqual(capturedUpdateData.assignedCircles, ['Gadchandur']);
    assert.deepEqual(capturedUpdateData.assignedVillages, ['Koradi']);
    assert.equal(capturedUpdateData.tokenVersion, 4);

    // 2. Promote officer to DISTRICT-scoped role (admin) -> clears jurisdiction arrays
    callCount = 0;
    const req2 = {
      params: { id: 'user-1' },
      user: { id: 'super-1', isWildcard: true, hierarchyLevel: 100 },
      body: { roleId: 'role-admin' },
      headers: {},
      ip: '127.0.0.1',
    };
    const res2 = createMockRes();
    await updateUser(req2, res2);

    assert.equal(res2.statusCode, 200);
    assert.equal(capturedUpdateData.role, 'SUB_COLLECTOR');
    assert.deepEqual(capturedUpdateData.assignedTalukas, []);
    assert.deepEqual(capturedUpdateData.assignedCircles, []);
    assert.deepEqual(capturedUpdateData.assignedVillages, []);
    assert.equal(capturedUpdateData.taluka, null);
  });

  it('blocks non-Superadmin from updating jurisdiction mappings via updateUser', async () => {
    const existingOfficer = {
      id: 'user-2',
      fullName: 'Talathi',
      email: 'talathi@chanda.gov.in',
      role: 'TALATHI',
      roleId: 'role-talathi',
      approvalStatus: 'APPROVED',
      roleRef: { ...seededRoles.find((r) => r.slug === 'talathi'), rolePermissions: [] },
      permissionOverrides: [],
    };
    prisma.user.findUnique = async () => existingOfficer;

    const req = {
      params: { id: 'user-2' },
      user: { id: 'admin-1', isWildcard: false, hierarchyLevel: 80, permissions: ['user.manage'] },
      body: { assignedVillages: ['Koradi'] },
      headers: {},
      ip: '127.0.0.1',
    };
    const res = createMockRes();
    await updateUser(req, res);

    assert.equal(res.statusCode, 403);
    assert.equal(res.body.success, false);
  });

  it('approveUser syncs legacy role enum when roleId changes and applies jurisdiction mapping', async () => {
    const pendingUser = {
      id: 'user-3',
      fullName: 'Pending Officer',
      email: 'pending@chanda.gov.in',
      role: 'TALATHI',
      roleId: 'role-talathi',
      tokenVersion: 1,
      approvalStatus: 'PENDING',
      isActive: false,
      roleRef: { ...seededRoles.find((r) => r.slug === 'talathi'), rolePermissions: [] },
      permissionOverrides: [],
    };

    let capturedUpdateData = null;
    let callCount = 0;
    prisma.user.findUnique = async () => {
      callCount += 1;
      if (callCount === 1) return pendingUser;
      return {
        ...pendingUser,
        ...capturedUpdateData,
        roleRef: { ...seededRoles.find((r) => r.id === 'role-circle_officer'), rolePermissions: [] },
      };
    };
    prisma.role.findUnique = async ({ where }) => seededRoles.find((r) => r.id === where.id) || null;
    prisma.user.update = async (args) => {
      capturedUpdateData = args.data;
      return { ...pendingUser, ...args.data };
    };

    const req = {
      params: { id: 'user-3' },
      user: { id: 'super-1', isWildcard: true, hierarchyLevel: 100 },
      body: {
        roleId: 'role-circle_officer',
        assignedTalukas: ['Warora'],
        assignedCircles: ['Shegaon'],
      },
      headers: {},
      ip: '127.0.0.1',
    };
    const res = createMockRes();
    await approveUser(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.equal(capturedUpdateData.approvalStatus, 'APPROVED');
    assert.equal(capturedUpdateData.isActive, true);
    assert.equal(capturedUpdateData.roleId, 'role-circle_officer');
    assert.equal(capturedUpdateData.role, 'CIRCLE_OFFICER');
    assert.deepEqual(capturedUpdateData.assignedTalukas, ['Warora']);
    assert.deepEqual(capturedUpdateData.assignedCircles, ['Shegaon']);
    assert.equal(capturedUpdateData.tokenVersion, 2);
  });
});
