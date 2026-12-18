import { google } from 'googleapis';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { Readable } from 'stream';
import ExcelJS from 'exceljs';
import prisma from '../config/prisma.js';
import { parsePrapatraBuffer } from '../parsers/prapatraParserJs.js';
import { reconcileAndSeedVillage } from './prapatraReconciliationService.js';
import { cleanVillageName } from '../utils/prapatraGenerator.js';

export const TALUKA_ALIASES = {
  bramhapuri: 'Brahmapuri',
  brahmapuri: 'Brahmapuri',
  saoli: 'Saoli',
  sawali: 'Saoli',
  pombhurna: 'Pombhurna',
  ponbhurna: 'Pombhurna',
  bhadravati: 'Bhadravati',
  bhadrawati: 'Bhadravati',
  gondpipri: 'Gondpipri',
  chandrapur: 'Chandrapur',
  warora: 'Warora',
  ballarpur: 'Ballarpur',
  chimur: 'Chimur',
  nagbhid: 'Nagbhid',
  sindewahi: 'Sindewahi',
  mul: 'Mul',
  korpana: 'Korpana',
  rajura: 'Rajura',
  jivati: 'Jivati',
  'चंद्रपूर': 'Chandrapur',
  'बल्लारपूर': 'Ballarpur',
  'वरोरा': 'Warora',
  'भद्रावती': 'Bhadravati',
  'राजुरा': 'Rajura',
  'कोरपना': 'Korpana',
  'जिवती': 'Jivati',
  'मूल': 'Mul',
  'मुल': 'Mul',
  'सावली': 'Saoli',
  'पोंभुर्णा': 'Pombhurna',
  'पोमभुर्णा': 'Pombhurna',
  'ब्रह्मपुरी': 'Brahmapuri',
  'ब्रम्हपुरी': 'Brahmapuri',
  'नागभीड': 'Nagbhid',
  'सिंदेवाही': 'Sindewahi',
  'चिमूर': 'Chimur',
  'चिमुर': 'Chimur',
  'गोंडपिपरी': 'Gondpipri'
};

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CREDENTIALS_PATH = path.resolve(__dirname, '../config/credentials.json');

export const ROOT_FOLDER_ID = '13SWYMwF9JOocnV_uKlfoqg7q6oNHRnMu';

let cachedDriveClient = null;

function loadDriveCredentials() {
  const envRaw =
    process.env.GOOGLE_DRIVE_CREDENTIALS_JSON ||
    process.env.GCP_CREDENTIALS_JSON ||
    '';

  if (envRaw.trim()) {
    const trimmed = envRaw.trim();
    const jsonText = trimmed.startsWith('{')
      ? trimmed
      : Buffer.from(trimmed, 'base64').toString('utf-8');
    return JSON.parse(jsonText);
  }

  if (fs.existsSync(CREDENTIALS_PATH)) {
    return JSON.parse(fs.readFileSync(CREDENTIALS_PATH, 'utf-8'));
  }

  throw new Error(
    'Google Drive credentials not configured. Set GOOGLE_DRIVE_CREDENTIALS_JSON in environment variables or add backend/src/config/credentials.json.'
  );
}

/**
 * Initializes and returns the authenticated Google Drive API client
 */
export function getDriveClient() {
  if (cachedDriveClient) {
    return cachedDriveClient;
  }

  const credentials = loadDriveCredentials();
  const auth = new google.auth.JWT({
    email: credentials.client_email,
    key: credentials.private_key,
    scopes: ['https://www.googleapis.com/auth/drive']
  });

  cachedDriveClient = {
    drive: google.drive({ version: 'v3', auth }),
    clientEmail: credentials.client_email,
    projectId: credentials.project_id
  };

  return cachedDriveClient;
}

/**
 * Checks connection to Google Drive and root folder accessibility
 */
export async function testDriveConnection(rootFolderId = ROOT_FOLDER_ID) {
  const { drive, clientEmail, projectId } = getDriveClient();

  const folderMeta = await drive.files.get({
    fileId: rootFolderId,
    fields: 'id, name, mimeType, capabilities, owners'
  });

  return {
    connected: true,
    clientEmail,
    projectId,
    folderId: folderMeta.data.id,
    folderName: folderMeta.data.name,
    canEdit: !!folderMeta.data.capabilities?.canEdit
  };
}

const FOLDER_MIME = 'application/vnd.google-apps.folder';
const SPREADSHEET_MIME = 'application/vnd.google-apps.spreadsheet';

export function normalizeTalukaName(taluka) {
  const cleaned = String(taluka || '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .trim();
  return TALUKA_ALIASES[cleaned.toLowerCase()] || cleaned;
}

function isSpreadsheetFile(item) {
  if (!item || item.mimeType === FOLDER_MIME) return false;
  if (item.mimeType === SPREADSHEET_MIME) return true;
  if (item.mimeType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') return true;
  if (item.mimeType === 'application/vnd.ms-excel') return true;
  return /\.(xlsx|xls)$/i.test(item.name || '');
}

async function listAllDriveChildren(drive, folderId, fields = 'nextPageToken, files(id, name, mimeType, modifiedTime, size)') {
  const items = [];
  let pageToken = undefined;
  do {
    const res = await drive.files.list({
      q: `'${folderId}' in parents and trashed = false`,
      fields,
      pageSize: 200,
      pageToken
    });
    if (res.data?.files?.length) {
      items.push(...res.data.files);
    }
    pageToken = res.data?.nextPageToken;
  } while (pageToken);
  return items;
}

/**
 * Recursively scans Google Drive folder hierarchy:
 * Root -> Talukas -> Optional Circles (including nested subfolders) -> Village Excel/Sheet files
 */
export async function scanDriveHierarchy(rootFolderId = ROOT_FOLDER_ID) {
  const { drive } = getDriveClient();

  // 1. Fetch all direct items in root (Taluka folders)
  const rootItems = await listAllDriveChildren(
    drive,
    rootFolderId,
    'nextPageToken, files(id, name, mimeType, modifiedTime)'
  );

  const talukas = [];
  const flatFiles = [];
  const skippedItems = [];

  const collectFolderSpreadsheets = async (folderId, canonicalTaluka, circleName) => {
    const children = await listAllDriveChildren(drive, folderId);
    const collected = [];
    for (const item of children) {
      if (item.mimeType === FOLDER_MIME) {
        const nested = await collectFolderSpreadsheets(item.id, canonicalTaluka, circleName);
        collected.push(...nested);
      } else if (isSpreadsheetFile(item)) {
        const villageName = cleanVillageName(item.name.replace(/\.(xlsx|xls)$/i, ''));
        const fileInfo = {
          fileId: item.id,
          fileName: item.name,
          villageName,
          taluka: canonicalTaluka,
          circle: circleName,
          mimeType: item.mimeType,
          size: item.size ? Number(item.size) : null,
          modifiedTime: item.modifiedTime
        };
        collected.push(fileInfo);
      } else {
        skippedItems.push({ fileId: item.id, fileName: item.name, mimeType: item.mimeType, taluka: canonicalTaluka, circle: circleName });
      }
    }
    return collected;
  };

  for (const talukaItem of rootItems) {
    if (talukaItem.mimeType !== FOLDER_MIME) {
      if (isSpreadsheetFile(talukaItem)) {
        flatFiles.push({
          fileId: talukaItem.id,
          fileName: talukaItem.name,
          villageName: cleanVillageName(talukaItem.name.replace(/\.(xlsx|xls)$/i, '')),
          taluka: 'District',
          circle: null,
          mimeType: talukaItem.mimeType,
          modifiedTime: talukaItem.modifiedTime
        });
      }
      continue;
    }

    const rawTalukaName = talukaItem.name.trim();
    const canonicalTaluka = normalizeTalukaName(rawTalukaName);

    const talukaEntry = {
      folderId: talukaItem.id,
      name: rawTalukaName,
      canonicalName: canonicalTaluka,
      circles: [],
      files: []
    };

    // 2. Fetch children of Taluka folder
    const talukaChildren = await listAllDriveChildren(drive, talukaItem.id);

    for (const child of talukaChildren) {
      if (child.mimeType === FOLDER_MIME) {
        // Circle / Subfolder found (supports nested subfolders inside Circle)
        const circleName = child.name.trim();
        const circleFiles = await collectFolderSpreadsheets(child.id, canonicalTaluka, circleName);
        talukaEntry.circles.push({
          folderId: child.id,
          name: circleName,
          files: circleFiles
        });
        flatFiles.push(...circleFiles);
      } else if (isSpreadsheetFile(child)) {
        // Direct Village file inside Taluka folder
        const villageName = cleanVillageName(child.name.replace(/\.(xlsx|xls)$/i, ''));
        const fileInfo = {
          fileId: child.id,
          fileName: child.name,
          villageName,
          taluka: canonicalTaluka,
          circle: null,
          mimeType: child.mimeType,
          size: child.size ? Number(child.size) : null,
          modifiedTime: child.modifiedTime
        };
        talukaEntry.files.push(fileInfo);
        flatFiles.push(fileInfo);
      } else {
        skippedItems.push({ fileId: child.id, fileName: child.name, mimeType: child.mimeType, taluka: canonicalTaluka, circle: null });
      }
    }

    talukas.push(talukaEntry);
  }

  return {
    rootFolderId,
    totalTalukas: talukas.length,
    totalFiles: flatFiles.length,
    skippedCount: skippedItems.length,
    skippedItems,
    talukas,
    flatFiles
  };
}

/**
 * Downloads a file buffer from Google Drive (handles both .xlsx and Google Sheets native)
 */
export async function downloadDriveFileBuffer(fileId, mimeType) {
  const { drive } = getDriveClient();

  if (mimeType === 'application/vnd.google-apps.spreadsheet') {
    // Export Google Sheet to XLSX binary buffer
    const res = await drive.files.export(
      {
        fileId,
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      },
      { responseType: 'arraybuffer' }
    );
    return Buffer.from(res.data);
  }

  // Standard binary download (.xlsx)
  const res = await drive.files.get(
    { fileId, alt: 'media' },
    { responseType: 'arraybuffer' }
  );
  return Buffer.from(res.data);
}

/**
 * Uploads an updated XLSX buffer back to the existing file in Google Drive
 */
export async function updateDriveFileBuffer(fileId, buffer, mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
  const { drive } = getDriveClient();

  const stream = new Readable();
  stream.push(buffer);
  stream.push(null);

  const res = await drive.files.update({
    fileId,
    media: {
      mimeType,
      body: stream
    },
    fields: 'id, name, modifiedTime, size'
  });

  return res.data;
}

/**
 * On-Demand Pull: Downloads village file from Google Drive and syncs into Portal DB
 */
export async function pullVillageFromDrive({ fileId, mimeType, taluka, villageName, circle }) {
  const buffer = await downloadDriveFileBuffer(fileId, mimeType);
  const targetTaluka = normalizeTalukaName(taluka) || 'Chandrapur';
  const targetVillage = cleanVillageName(villageName || 'Unspecified');

  // Parse using existing pure JS Prapatra & Parcel parser
  const parseResult = await parsePrapatraBuffer(buffer, targetTaluka, targetVillage);

  if (!parseResult || !parseResult.parcels || parseResult.parcels.length === 0) {
    throw new Error(`कोणताही वैध जमीन अभिलेख डेटा '${targetVillage}' शीटमध्ये आढळला नाही.`);
  }

  // Idempotent reconcile and seed
  const syncResult = await reconcileAndSeedVillage({
    parcels: parseResult.parcels,
    stats: parseResult.stats,
    targetTaluka,
    finalVillage: targetVillage,
    villageCode: parseResult.villageCode || '001'
  });

  return {
    success: true,
    fileId,
    taluka: targetTaluka,
    villageName: targetVillage,
    circle: circle || null,
    totalRecords: parseResult.parcels.length,
    detectedLayout: parseResult.detectedLayout,
    areaColumnsCount: parseResult.areaColumnsCount,
    warnings: parseResult.warnings || [],
    syncResult
  };
}

/**
 * On-Demand Push: Reads portal database parcels for a village and updates the Google Drive Excel file
 */
export async function pushPortalVillageToDrive({ fileId, mimeType, taluka, villageName }) {
  const targetTaluka = normalizeTalukaName(taluka);
  const targetVillage = cleanVillageName(villageName);

  // 1. Fetch current parcels from DB
  const dbParcels = await prisma.landParcel.findMany({
    where: {
      taluka: { equals: targetTaluka, mode: 'insensitive' },
      villageName: { equals: targetVillage, mode: 'insensitive' }
    },
    orderBy: { gatNumber: 'asc' }
  });

  if (dbParcels.length === 0) {
    throw new Error(`पोर्टलमध्ये '${targetTaluka} - ${targetVillage}' साठी कोणतेही रेकॉर्ड उपलब्ध नाहीत.`);
  }

  // 2. Download existing Excel to preserve layout & custom columns
  const existingBuffer = await downloadDriveFileBuffer(fileId, mimeType);
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(existingBuffer);

  const worksheet = workbook.worksheets[0];
  if (!worksheet) {
    throw new Error('एक्सेल शीट रिकामी आहे.');
  }

  // Find header row (usually row 1 or 2)
  let headerRowIndex = 1;
  for (let r = 1; r <= Math.min(5, worksheet.rowCount); r++) {
    const rowValues = worksheet.getRow(r).values || [];
    const text = rowValues.join(' ');
    if (['गट', 'सर्व्हे', 'खातेदार', 'क्षेत्र', 'भोगवटा'].some(k => text.includes(k))) {
      headerRowIndex = r;
      break;
    }
  }

  // Build a lookup of DB parcels by Gat Number
  const dbGatMap = new Map();
  for (const p of dbParcels) {
    const cleanGat = String(p.gatNumber || '').trim();
    if (cleanGat) dbGatMap.set(cleanGat, p);
  }

  // Update existing rows where matching Gat is found
  let updatedRowsCount = 0;
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber <= headerRowIndex) return;

    // Scan cells in this row to find the Gat number
    const values = row.values || [];
    for (let c = 1; c < values.length; c++) {
      const val = String(values[c] || '').trim();
      if (dbGatMap.has(val)) {
        const p = dbGatMap.get(val);
        // Note that this row was matched
        dbGatMap.delete(val);
        updatedRowsCount++;
        break;
      }
    }
  });

  // If there are net-new parcels created in Portal that aren't yet in Excel, append them
  let addedRowsCount = 0;
  if (dbGatMap.size > 0) {
    for (const [gat, p] of dbGatMap.entries()) {
      worksheet.addRow([
        worksheet.rowCount,
        p.taluka,
        p.villageCode || '',
        p.villageName,
        p.oldSurveyNo || '',
        p.gatNumber,
        p.hissaNumber || '0',
        Number(p.totalAreaHa || 0),
        p.tenureClass
      ]);
      addedRowsCount++;
    }
  }

  // 3. Save to buffer and update in Drive
  const newBuffer = await workbook.xlsx.writeBuffer();
  const updateMeta = await updateDriveFileBuffer(fileId, Buffer.from(newBuffer));

  return {
    success: true,
    fileId,
    taluka: targetTaluka,
    villageName: targetVillage,
    updatedRowsCount,
    addedRowsCount,
    totalDbParcels: dbParcels.length,
    modifiedTime: updateMeta.modifiedTime
  };
}

/**
 * On-Demand: Add a custom column to a village Excel sheet in Google Drive
 */
export async function addColumnToDriveFile({ fileId, mimeType, columnName, defaultValue = '' }) {
  if (!columnName || !columnName.trim()) {
    throw new Error('स्तंभाचे / कॉलमचे नाव आवश्यक आहे (Column name is required).');
  }

  const existingBuffer = await downloadDriveFileBuffer(fileId, mimeType);
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(existingBuffer);

  const worksheet = workbook.worksheets[0];
  if (!worksheet) {
    throw new Error('एक्सेल शीट उपलब्ध नाही.');
  }

  // Find header row
  let headerRowIndex = 1;
  for (let r = 1; r <= Math.min(5, worksheet.rowCount); r++) {
    const rowValues = worksheet.getRow(r).values || [];
    const text = rowValues.join(' ');
    if (['गट', 'सर्व्हे', 'खातेदार', 'क्षेत्र', 'भोगवटा'].some(k => text.includes(k))) {
      headerRowIndex = r;
      break;
    }
  }

  const headerRow = worksheet.getRow(headerRowIndex);
  const nextColIndex = (headerRow.cellCount || headerRow.actualCellCount || 10) + 1;

  // Add header
  const newHeaderCell = headerRow.getCell(nextColIndex);
  newHeaderCell.value = columnName.trim();
  headerRow.commit();

  // Optionally set default values in all rows
  if (defaultValue) {
    for (let r = headerRowIndex + 1; r <= worksheet.rowCount; r++) {
      const row = worksheet.getRow(r);
      row.getCell(nextColIndex).value = defaultValue;
      row.commit();
    }
  }

  const newBuffer = await workbook.xlsx.writeBuffer();
  const updateMeta = await updateDriveFileBuffer(fileId, Buffer.from(newBuffer));

  return {
    success: true,
    fileId,
    columnName: columnName.trim(),
    columnIndex: nextColIndex,
    modifiedTime: updateMeta.modifiedTime
  };
}

/**
 * On-Demand: Add a new row to a village Excel sheet in Google Drive and sync with DB
 */
export async function addRowToDriveFile({ fileId, mimeType, taluka, villageName, rowData }) {
  const existingBuffer = await downloadDriveFileBuffer(fileId, mimeType);
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(existingBuffer);

  const worksheet = workbook.worksheets[0];
  if (!worksheet) {
    throw new Error('एक्सेल शीट उपलब्ध नाही.');
  }

  // Append new row
  const rowValues = Array.isArray(rowData)
    ? rowData
    : [
        worksheet.rowCount,
        taluka || 'Chandrapur',
        rowData.villageCode || '001',
        villageName || 'Unspecified',
        rowData.oldSurveyNo || '',
        rowData.gatNumber || '',
        rowData.hissaNumber || '0',
        Number(rowData.totalAreaHa || 0),
        rowData.tenureClass || 'BHOGVATDAR_CLASS_1',
        rowData.ownerName || '',
        rowData.remarks || ''
      ];

  worksheet.addRow(rowValues);

  const newBuffer = await workbook.xlsx.writeBuffer();
  const updateMeta = await updateDriveFileBuffer(fileId, Buffer.from(newBuffer));

  return {
    success: true,
    fileId,
    rowNumber: worksheet.rowCount,
    modifiedTime: updateMeta.modifiedTime
  };
}
