# 🏛️ Chandrapur Land Records & Governance Platform

## Comprehensive Technical & Product Documentation

**Project Name:** Chandrapur Land Records & Governance Platform (`chanda`)
**Version:** 1.0.0
**Document Classification:** Official – Government Technical Use
**Target Audience:** District Collectorate IT Cell, DIT Maharashtra, NIC, MahaIT, Developers, Auditors
**Statutory Baseline:** Maharashtra Land Revenue Code (MLRC) 1966
**Geographic Scope:** District Collectorate, Chandrapur (Government of Maharashtra)

---

# Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Statutory & Legal Framework](#2-statutory--legal-framework)
3. [Product Overview & Feature Catalog](#3-product-overview--feature-catalog)
4. [System Architecture](#4-system-architecture)
5. [Technology Stack](#5-technology-stack)
6. [Database Schema & Data Dictionary](#6-database-schema--data-dictionary)
7. [Data Storage Architecture](#7-data-storage-architecture)
8. [Authentication, Authorization & RBAC](#8-authentication-authorization--rbac)
9. [RESTful API Reference](#9-restful-api-reference)
10. [Data Flow Diagrams](#10-data-flow-diagrams)
11. [Frontend Architecture & Routes](#11-frontend-architecture--routes)
12. [Security Architecture & Compliance](#12-security-architecture--compliance)
13. [Deployment, DevOps & Sizing](#13-deployment-devops--sizing)
14. [Operational Runbook](#14-operational-runbook)
15. [Taluka Administrative Reference](#15-taluka-administrative-reference)
16. [Appendix: Revenue Glossary & MLRC Sections](#16-appendix-revenue-glossary--mlrc-sections)

---

# 1. Executive Summary

The **Chandrapur Land Records & Governance Platform** is a statutory land intelligence and quasi-judicial enforcement system for the District Collectorate, Chandrapur, Government of Maharashtra. Built under the Maharashtra Land Revenue Code (MLRC) 1966, the platform:

| Objective | Description |
|-----------|-------------|
| **1950 Baseline Title Provenance** | Establishes a deterministic backward-tracing title linkage between modern 7/12 records and original 1950 settlement registers. Eliminates illicit tenure transitions (e.g., unapproved Class-2 → Class-1 conversion). |
| **Tribal Land Safeguards** | Automates enforcement of MLRC Sections 36 & 36A, flagging unauthorized sales/mortgages/transfers of Scheduled Tribe holdings to non-tribals without Collector sanction. |
| **Encroachment & Govt Land Protection** | Provides automated monitoring under MLRC Sections 50-54 to identify and evict encroachments on Government lands (*Sarkar Shasan*), Grazing Pastures (*Gairan*), and Public Utilities. |
| **Quasi-Judicial Hearing Diary** | Digitally tracks the complete lifecycle of revenue dispute proceedings before SDO/Tehsildar — from spot inspections (*Panchnama*) and show-cause notices to final *Shasan Jama* (Government Repossession) resumption orders. |
| **Statutory Prapatra-3 Audit Automation** | Auto-generates the statutory 13-column Maharashtra Revenue Department monthly audit booklet in Excel format across all 15 Talukas. |
| **Hybrid Document Management (DMS)** | Links high-resolution digital scans (Cloudinary/GCS) directly with physical archives in the District Record Room, indexing physical Rack Number, Bundle Number, and File Number. |
| **Multi-Tenant RBAC** | Role-based access control with 8 officer roles (Collector → Talathi), jurisdiction scoping (District/Sub-Division/Taluka/Circle/Village), and DPDPA 2023 compliance. |

---

# 2. Statutory & Legal Framework

## 2.1 Maharashtra Land Revenue Code (MLRC) 1966

| Statutory Provision | Marathi Term | Description | System Enforcement |
|---------------------|-------------|-------------|-------------------|
| **MLRC Sec 29 & 30** | भूधारणा प्रकार (Tenure Classification) | Classification of tenures: Bhogvatdar Class-1, Class-2, Government | Strict tenure class validation; automated alerts on unauthorized class mutation without sanction orders |
| **MLRC Sec 36 & 36A** | आदिवासी जमीन संरक्षण (Tribal Land Protection) | Protection of Scheduled Tribe landholdings from transfer to non-tribals | Automated red-flagging of any non-tribal transfer where 1950 baseline indicates tribal ownership |
| **MLRC Sec 44** | अकृषिक रूपांतर (NA Conversion) | Unapproved Non-Agricultural conversion | Flags agricultural land put to residential/commercial/industrial use without prior Collector sanction |
| **MLRC Sec 50-54** | गायरान व शासकीय भूमी अतिक्रमण (Encroachment) | Eviction of encroachments on Government & Gairan lands | Automatic case registration for unauthorized possession with eviction order tracking |
| **MLRC Act 1975 (XXXV)** | आदिवासी जमीन पुनर्प्राप्ति (Restoration to Tribals) | Restoration of lands to Scheduled Tribes | Backward provenance tracking triggers restoration cases to original tribal lineage or government resumption |
| **Govt Resolution (Rev & Forest)** | प्रपत्र १ ते ६ (Prapatra 1-6) | Monthly land audit formats | Automated compilation of 13-column statutory audit registers with cryptographic data integrity |

## 2.2 Key Legal Terminology

| Term | Marathi | Definition |
|------|---------|------------|
| **Bhogvatdar Class-1** | भोगवटादार वर्ग-१ | Absolute freehold rights; alienable and inheritable without prior administrative permission |
| **Bhogvatdar Class-2** | भोगवटादार वर्ग-२ | Conditional/restricted tenure (government-granted, ceiling surplus, tribal allotments). Requires Collector/SDO sanction before sale, mortgage, partition, or NA conversion |
| **Sarkar / Shasan** | शासकीय जमीन / शासन | Lands vested exclusively in the State (Gairan pasture lands under Sec 50-54, riverbeds, public utility lands) |
| **Devasthan / Inam** | देवस्थान / इनाम | Lands assigned to support temples, religious trusts, or traditional village service grants; transfers strictly barred |
| **Shartbhang** | शर्तभंग | Breach of allotment conditions (unauthorized transfer, unapproved lease, or commercial use of Class-2 land) |
| **Adivasi Land Transfer** | आदिवासी जमीन हस्तांतरण | Restrictions under MLRC Sections 36 & 36A barring transfer of tribal land to non-tribals without prior sanction |
| **Pokalist Nondi** | पोकळीस्त नोंदी | Defunct, unauthorized, or "hollow" historical remarks entered without supporting mutation orders |
| **Shasan Jama** | शासन जमा | Resumption/confiscation order by District Collector returning illegally alienated/encroached land to state ownership |
| **Prapatra-3** | प्रपत्र-३ अहवाल | Official statutory 13-column reporting format for field verification of Class-2 conditions, tribal lands, and recovery of state lands |

---

# 3. Product Overview & Feature Catalog

## 3.1 Seven Core Functional Modules

```
┌─────────────────────────────────────────────────────────────────────┐
│                    MODULE 1: PUBLIC LAND PORTAL                      │
│  Citizen Interface - Landing, 7/12 Search, Taluka Slider            │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│              MODULE 2: EXECUTIVE REVENUE DASHBOARD                   │
│  District Command Center - KPIs, Violations, Tenure Breakdown       │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│         MODULE 3: LAND PARCEL REGISTRY & 1950 PROVENANCE             │
│  Parcel Explorer, UPI-based 360° Trace, Backward/Forward Linkage    │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│       MODULE 4: QUASI-JUDICIAL ENFORCEMENT & SDO COURT HEARINGS      │
│  Cases, Hearings, Shasan Jama, Panchnama, Show-Cause Notices        │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│           MODULE 5: COLLECTORATE DMS (DIGITAL VAULT)                 │
│  Cloudinary/GCS + Physical Rack-Bundle-File Coordinates             │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│          MODULE 6: RAW VILLAGE EXCEL BULK INGESTION ENGINE           │
│  Talathi Village Batch, Duplicate Detection, UPI Generation          │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│          MODULE 7: PRAPATRA-3 STATUTORY AUDIT & EXCEL EXPORT         │
│  13-Column Prapatra-3, Prapatra 1-5 Booklets, 46-Point Checklist    │
└─────────────────────────────────────────────────────────────────────┘
```

## 3.2 Feature Detail Matrix

| Feature | Module | Route | API Endpoint | Description |
|---------|--------|-------|--------------|-------------|
| Executive Dashboard | Module 2 | `/dashboard` | `GET /api/analytics/summary` | KPIs, violation rollup, tenure distribution, taluka analytics |
| Parcel Registry | Module 3 | `/parcels` | `GET /api/parcels` | Filterable, paginated parcel registry with tenure/dispute filters |
| 360° Parcel Trace | Module 3 | `/parcels/:upi/trace` | `GET /api/parcels/:upi/trace` | Complete 1950 backward + forward enforcement dossier per parcel |
| Parcel Dossier PDF | Module 3 | `/parcels/:upi/export-pdf` | `GET /api/parcels/:upi/export-pdf` | Export provenance dossier as PDF |
| Bulk Excel Upload | Module 6 | `/bulk-upload` | `POST /api/parcels/bulk-upload` | Streaming ingestion of raw village Excel sheets (.xlsx/.xls) |
| Sample Template | Module 6 | `/bulk-upload` | `GET /api/parcels/sample-template` | Download pre-formatted village ingestion template |
| Prapatra-3 Report | Module 7 | `/reports` | `GET /api/reports/prapatra-3` | Stream download official 13-column Prapatra-3 Excel booklet |
| Prapatra-3 Preview | Module 7 | `/reports` | `GET /api/reports/prapatra-3/preview` | JSON preview of Prapatra-3 columns for UI tables |
| Quasi-Judicial Cases | Module 4 | `/cases` | `GET /api/cases` | Enforcement cases with filtering by taluka/violation/status |
| Create Case | Module 4 | `/cases` | `POST /api/cases` | Register new enforcement/violation case against a parcel |
| Add Hearing | Module 4 | `/cases/:id/hearings` | `POST /api/cases/:id/hearings` | Log hearing proceedings & next date |
| Update Case Status | Module 4 | `/cases/:id/status` | `PATCH /api/cases/:id/status` | Update legal status, issue final order, trigger Shasan Jama |
| Document Upload | Module 5 | `/documents` | `POST /api/documents/upload` | Stream upload document to Cloudinary/GCS + catalog rack coordinates |
| Document List | Module 5 | `/documents` | `GET /api/documents` | List DMS documents with physical coordinates |
| Signed Document URL | Module 5 | `/documents/:id/signed-url` | `GET /api/documents/:id/signed-url` | Generate secure time-limited signed URL for private documents |
| Booklet Export | Module 7 | `/reports` | `GET /api/booklets/export-excel\|pdf` | Export Booklet 1-4 as Excel/PDF |
| Prapatra 1-5 | Module 7 | `/reports` | `GET /api/prapatra/:id` | Prapatra 1-5 in JSON/Excel/PDF formats |
| Goshwara Rollup | Module 7 | `/reports` | `POST /api/prapatra/goshwara/export-excel\|pdf` | Dynamic Goshwara aggregation across village/taluka/district |
| Renumbering Parcha | Module 7 | `/reports` | `GET/POST /api/prapatra/renumbering-parcha/*` | Renumbering Parcha data and export |
| Google Drive Sync | Module 6 | N/A | `GET/POST /api/drive-sync/*` | Drive status, scan, pull, push, add-column, add-row |
| Authentication | N/A | `/login` | `POST /api/auth/login` | Officer login with JWT (8h officer / 24h citizen expiry) |
| Self-Registration | N/A | N/A | `POST /api/auth/self-register` | Public officer registration (PENDING approval) |
| User Management | N/A | N/A | `GET/POST/PATCH /api/rbac/users` | CRUD user accounts with jurisdiction scoping |
| Role Management | N/A | N/A | `GET/POST/PATCH/DELETE /api/rbac/roles` | Dynamic role CRUD with permission matrix |
| Audit Logs | N/A | N/A | `GET /api/rbac/audit-logs` | Tamper-evident system audit trail |
| DPDPA Export | N/A | N/A | `GET /api/auth/dpdpa/export` | Data portability under DPDPA 2023 Sec 11 |
| DPDPA Erasure | N/A | N/A | `POST /api/auth/dpdpa/erasure-request` | Right to erasure under DPDPA 2023 Sec 12 |
| Health Check | N/A | N/A | `GET /api/health` | Service health check for load balancer probes |

---

# 4. System Architecture

## 4.1 High-Level Architecture (Multi-Tier SOA)

```mermaid
graph TD
    subgraph Client_Tier["Presentation Tier - Mobile / Desktop / Field Tablets"]
        Browser["Citizen & Officer Web Browser<br/>(Chromium / Safari / Firefox)"]
        Mobile["Mobile / Tablet Viewport<br/>(360px - 768px Responsive)"]
    end

    subgraph App_Tier["Application & Routing Tier - Next.js 14 / Node.js"]
        NextServer["Next.js 14 App Router<br/>(SSR / ISR / Client Components)"]
        Tailwind["Tailwind CSS Modern Engine<br/>(Responsive Breakpoint Matrix)"]
        SWR_Cache["Client-Side SWR Cache<br/>(localStorage + sessionStorage)"]
    end

    subgraph Api_Tier["Micro-Service & Business Logic Tier - Express.js"]
        ExpressApp["Express.js API Gateway - Port 5000"]
        CORS_MW["Strict CORS Whitelist<br/>(No wildcards)"]
        RateLimit["express-rate-limit<br/>(Brute-force & pool protection)"]
        Auth_MW["JWT Authentication Middleware<br/>(SWR user cache)"]
        RBAC_MW["Granular Permission Middleware<br/>(role.manage, parcel.view, etc.)"]
        Audit_MW["Audit Trail Middleware<br/>(Section 65B Indian Evidence Act)"]
        PrismaORM["Prisma ORM 5.22 Data Layer<br/>(Parameterized queries)"]
        ExcelEngine["ExcelJS Streaming Engine<br/>(Raw Parser & Prapatra-3 Generator)"]
        Cloudinary["Cloudinary DMS SDK<br/>(Secure HTTPS Scans)"]
        GCS["Google Cloud Storage<br/>(Object Storage for DMS)"]
    end

    subgraph Data_Tier["Data Persistence & Physical Vault Tier"]
        PostgreSQL[("PostgreSQL 15+<br/>(Neon Cloud / NIC SDC)<br/>pgcrypto / B-Tree Indexes<br/>UUIDv4 Primary Keys")]
        Sessions["Session Store<br/>(PostgreSQL sessions table)"]
        AuditLogs["Audit Log Table<br/>(Tamper-evident)"]
        DMSStorage["Cloudinary / GCS Encrypted Document Vault"]
        PhysicalVault["District Collectorate Physical Record Room<br/>(Rack No / Bundle No / File No)"]
    end

    Browser -->|HTTPS / WSS| NextServer
    Mobile -->|HTTPS / WSS| NextServer
    NextServer -->|Client-Side REST Fetch| ExpressApp
    ExpressApp --> CORS_MW
    CORS_MW --> RateLimit
    RateLimit --> Auth_MW
    Auth_MW --> RBAC_MW
    RBAC_MW --> Audit_MW
    Audit_MW --> PrismaORM
    Audit_MW --> ExcelEngine
    PrismaORM -->|Connection Pooling / SSL| PostgreSQL
    PrismaORM --> Sessions
    PrismaORM --> AuditLogs
    ExpressApp -->|Document Scans| DMSStorage
    ExpressApp -->|Physical Room Mapping| PhysicalVault
```

## 4.2 Module Interaction Flow

```mermaid
graph LR
    M1["1. Public Land Portal<br/>(Citizen Interface)"] --> M2["2. Executive Dashboard<br/>(District Command)"]
    M6["6. Raw Excel Ingestion<br/>(Talathi Village Batch)"] --> M3["3. Land Registry<br/>(1950 Provenance Engine)"]
    M3 --> M4["4. SDO Hearing Court<br/>(Quasi-Judicial Cases)"]
    M4 --> M5["5. Collectorate DMS<br/>(Physical & Digital Vault)"]
    M4 --> M7["7. Prapatra-3 Export<br/>(Statutory MLRC Audit)"]
    M3 --> M7
    M5 --> M7
```

## 4.3 Authentication & Request Flow

```mermaid
sequenceDiagram
    participant U as Officer / Citizen
    participant F as Frontend (Next.js)
    participant A as API Gateway (Express)
    participant D as PostgreSQL (Neon)
    participant C as Cloudinary / GCS

    U->>F: Login (email/mobile + password)
    F->>A: POST /api/auth/login
    A->>D: Validate credentials + load RBAC
    D-->>A: User + permissions + tokenVersion
    A->>A: Sign JWT (8h officer / 24h citizen)
    A-->>F: { token, user }
    F->>F: Store token in localStorage

    U->>F: Request parcel trace (GET /api/parcels/:upi/trace)
    F->>A: GET /api/parcels/:upi/trace + Bearer JWT
    A->>A: Verify JWT + check RBAC permission (parcel.view)
    A->>A: Check jurisdiction scope (taluka/circle/village)
    A->>D: Query land_parcels + backward_histories + forward_cases + dms_documents
    D-->>A: Parcel trace data
    A-->>F: JSON response
    F-->>U: Render 360-degree Trace Drawer

    U->>F: Upload document (POST /api/documents/upload)
    F->>A: Multipart file + metadata
    A->>C: Stream upload to Cloudinary/GCS
    C-->>A: storageUrl + publicId
    A->>D: Insert dms_document record (rack/bundle/file coords)
    A-->>F: Document metadata object
```

---

# 5. Technology Stack

## 5.1 Frontend Tier

| Component | Technology | Version | Purpose |
|-----------|-----------|---------|---------|
| Framework | Next.js 14 (App Router) | 14.2.18 | SSR / ISR / Client Components, dynamic routing |
| Language | JavaScript (ESM) | ES2022 | Application logic |
| Styling | Tailwind CSS | 3.4.15 | Utility-first CSS, responsive breakpoints |
| Icons | Lucide React | 0.460.0 | Scalable vector iconography |
| State | React Hooks | React 18 | useState, useEffect, useRef, useCallback |
| API Client | Custom `api.js` | - | Centralized fetch with SWR cache, dedup, auth headers |
| i18n | Custom LanguageContext | - | English / Marathi bilingual support |
| Charts | Custom SVG components | - | Donut, mountain/trend charts for analytics |
| Fonts | Noto Sans + Noto Sans Devanagari | Google Fonts | Bilingual typography |

## 5.2 Backend Tier

| Component | Technology | Version | Purpose |
|-----------|-----------|---------|---------|
| Runtime | Node.js | 18/20/22 LTS | Server-side execution |
| API Framework | Express.js | 4.21.1 | REST API, ESM modules |
| ORM | Prisma | 5.22.0 | Type-safe DB queries, migrations |
| Database | PostgreSQL | 15+ (Neon Cloud) | ACID relational storage, pgcrypto |
| Connection | @neondatabase/serverless + @prisma/adapter-neon | 0.10.4 / 5.22.0 | WebSocket adapter over port 443 |
| Excel Processing | ExcelJS | 4.4.0 | Streaming XLSX parse/generate |
| File Upload | Multer | 1.4.5-lts.1 | Memory storage, 25MB cap, MIME whitelist |
| Auth | jsonwebtoken + bcrypt | 9.0.3 / 6.0.0 | JWT signing, password hashing |
| Rate Limiting | express-rate-limit | 8.7.0 | Brute-force & API throttling |
| Security Headers | helmet | 8.3.0 | HTTP security headers |
| CORS | cors | 2.8.5 | Strict origin whitelist |
| Cloud Storage | cloudinary | 2.5.1 | DMS document vault (fallback) |
| Cloud Storage | @google-cloud/storage | 7.22.0 | GCS object storage (primary) |
| PDF Generation | pdfmake | 0.3.11 | Statutory booklet PDF export |
| WebSocket | ws | 8.22.0 | Neon WebSocket constructor |
| Logging | Custom logger.js | - | Structured request logging with request IDs |
| Dev | nodemon | 3.1.7 | Auto-reload on code changes |
| Orchestration | concurrently | 9.1.2 | Dual dev server launch |

## 5.3 Infrastructure

| Tier | Component | Specification |
|------|-----------|---------------|
| Database | PostgreSQL 15+ | Neon Cloud (serverless, autoscaling, scale-to-zero) with pgcrypto extension |
| Object Storage | Cloudinary / GCS | Encrypted cloud vault for scanned documents |
| Physical Vault | District Record Room | Rack No / Bundle No / File No physical coordinate mapping |
| Network | TLS 1.3 | End-to-end HTTPS |
| Reverse Proxy | NGINX (production) | SSL termination, rate-limiting |
| Process Manager | PM2 / Kubernetes | Production deployment |

---

# 6. Database Schema & Data Dictionary

## 6.1 Entity-Relationship Diagram

```mermaid
erDiagram
    LAND_PARCELS ||--o{ BACKWARD_HISTORIES : "has historical provenance"
    LAND_PARCELS ||--o{ FORWARD_ENFORCEMENT_CASES : "has legal violations"
    LAND_PARCELS ||--o{ DMS_DOCUMENTS : "has scanned records"
    LAND_PARCELS ||--o{ CEILING_RECORDS : "ceiling surplus records"
    LAND_PARCELS ||--o{ BHUDAN_RECORDS : "bhoodan/gramdan records"
    LAND_PARCELS ||--o{ TRIBAL_RECORDS : "tribal land records"
    LAND_PARCELS ||--o{ TENANCY89A_RECORDS : "tenancy act records"
    FORWARD_ENFORCEMENT_CASES ||--o{ CASE_HEARINGS : "schedules court dates"
    FORWARD_ENFORCEMENT_CASES ||--o{ DMS_DOCUMENTS : "attaches case orders"
    BACKWARD_HISTORIES ||--o{ DMS_DOCUMENTS : "attaches old sanads"
    ROLE ||--o{ USER : "has users"
    ROLE ||--o{ ROLE_PERMISSION : "has permissions"
    PERMISSION ||--o{ ROLE_PERMISSION : "assigned to roles"
    USER ||--o{ SESSION : "has sessions"
    USER ||--o{ AUDIT_LOG : "performs actions"
    USER ||--o{ USER_PERMISSION_OVERRIDE : "has custom overrides"
    PERMISSION ||--o{ USER_PERMISSION_OVERRIDE : "overridden per user"
```

## 6.2 Core Models

### 6.2.1 LandParcel (Master Registry)

| Field | Type | Constraints | Description | Example |
|-------|------|-------------|-------------|---------|
| `id` | UUID | PK, dbgenerated | Primary key | `gen_random_uuid()` |
| `upi` | VarChar(64) | UK | Unique Parcel Identifier | `MH-CHA-WAR-042-0019-01` |
| `district` | VarChar(64) | Default "Chandrapur" | District name | `Chandrapur` |
| `taluka` | VarChar(64) | Indexed | Taluka name | `Warora` |
| `revenueCircle` | VarChar(128) | Nullable | Revenue circle | `Wardha Circle` |
| `villageCode` | VarChar(32) | Indexed | Village code | `042` |
| `villageName` | VarChar(255) | Indexed | Village name | `Kosarsar` |
| `oldSurveyNo` | VarChar(255) | Nullable | Old survey number (जुना स.नं.) | `12` |
| `gatNumber` | VarChar(64) | Indexed | New Gat number (नवा गट क्र.) | `19` |
| `hissaNumber` | VarChar(16) | Nullable | Hissa number (हिस्सा क्र.) | `01` |
| `totalAreaHa` | Decimal(12,4) | - | Total area in hectares | `12.4500` |
| `potkharabaAreaHa` | Decimal(12,4) | Default 0 | Uncultivable area | `0.5000` |
| `tenureClass` | TenureClass | Indexed | Tenure classification | `BHOGVATDAR_CLASS_2` |
| `hasActiveDispute` | Boolean | Default false, Indexed | Active dispute flag | `true` |
| `metadata` | JsonB | Nullable | Extensible JSON metadata | `{"ownerName": "...", "flags": {...}}` |
| `createdAt` | Timestamptz | Default now() | Creation timestamp | - |
| `updatedAt` | Timestamptz | Auto-updated | Last update timestamp | - |

**Indexes:** `idx_parcel_hierarchy_lookup` (taluka, villageCode, gatNumber), `idx_parcel_tenure` (tenureClass), `idx_parcel_dispute` (hasActiveDispute), `idx_parcel_metadata_gin` (GIN on metadata)

### 6.2.2 BackwardHistory (1950 Provenance)

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | UUID | PK | Primary key |
| `parcelId` | UUID | FK → LandParcel | Parcel reference |
| `epochYear` | Int | Indexed | Epoch year (1950, 1972, 1995, etc.) |
| `recordDate` | Date | Nullable | Record date |
| `ferfarNumber` | VarChar(128) | Indexed | Mutation/Ferfar number |
| `ownerName` | VarChar(255) | - | Titleholder name |
| `khataNumber` | VarChar(128) | Nullable | Khata number |
| `areaHa` | Decimal(12,4) | - | Area in hectares at epoch |
| `tenureClass` | TenureClass | - | Tenure at epoch |
| `wasGovtLand` | Boolean | Default false, Indexed | Was Sarkar/Shasan in this epoch |
| `mutationType` | VarChar(128) | Nullable | Varas / Kharedikhat / वाटप |
| `remarks` | Text | Nullable | Remarks |
| `createdAt` | Timestamptz | Default now() | - |

**Indexes:** `idx_backward_timeline` (parcelId, epochYear DESC), `idx_backward_ferfar` (ferfarNumber), `idx_backward_govt_flag` (wasGovtLand)

### 6.2.3 ForwardEnforcementCase (Quasi-Judicial Cases)

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | UUID | PK | Primary key |
| `parcelId` | UUID | FK → LandParcel | Parcel reference |
| `caseNumber` | VarChar(128) | UK | Case number (e.g., `SDO/REV/2026/892`) |
| `violationType` | ViolationType | Indexed | Type of violation |
| `status` | EnforcementStatus | Default FLAGGED_IN_AUDIT, Indexed | Case status |
| `encroachedAreaHa` | Decimal(12,4) | Default 0 | Encroached area in Ha |
| `occupantName` | VarChar(255) | Nullable | Current occupant name |
| `prapatraCategory` | VarChar(32) | Nullable | Prapatra category (1, 2, or 3) |
| `investigatingOfficer` | VarChar(128) | Nullable | Investigating officer |
| `showCauseNoticeDate` | Date | Nullable | Show-cause notice date |
| `orderDate` | Date | Nullable | Order date |
| `finalOrderDetails` | Text | Nullable | Final order details |
| `isRepossessedToGovt` | Boolean | Default false, Indexed | शासन जमा flag |
| `createdAt` | Timestamptz | Default now() | - |
| `updatedAt` | Timestamptz | Auto-updated | - |

**Indexes:** `idx_forward_parcel_status` (parcelId, status), `idx_forward_violation_status` (violationType, status), `idx_forward_repossessed` (isRepossessedToGovt)

### 6.2.4 CaseHearing

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | UUID | PK | Primary key |
| `caseId` | UUID | FK → ForwardEnforcementCase | Case reference |
| `hearingDate` | Date | - | Hearing date |
| `authority` | VarChar(64) | - | Tehsildar / SDO / Collector |
| `proceedingsLog` | Text | - | Hearing proceedings |
| `nextHearingDate` | Date | Nullable | Next hearing date |
| `createdAt` | Timestamptz | Default now() | - |

**Index:** `idx_case_hearing_date` (caseId, hearingDate DESC)

### 6.2.5 DmsDocument (Document Management System)

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | UUID | PK | Primary key |
| `parcelId` | UUID | FK → LandParcel (SetNull) | Parcel reference |
| `caseId` | UUID | FK → ForwardEnforcementCase (SetNull) | Case reference |
| `backwardHistoryId` | UUID | FK → BackwardHistory (SetNull) | Epoch reference |
| `title` | VarChar(255) | - | Document title |
| `docType` | DMSDocType | - | Document type |
| `cloudinaryPublicId` | VarChar(255) | - | Cloudinary public ID |
| `storageUrl` | VarChar(1024) | - | Storage URL |
| `fileSizeBytes` | BigInt | - | File size in bytes |
| `mimeType` | VarChar(64) | Default application/pdf | MIME type |
| `recordRoomRackNo` | VarChar(64) | Nullable | Physical rack number |
| `recordRoomBundleNo` | VarChar(64) | Nullable | Physical bundle number |
| `fileNumber` | VarChar(128) | Nullable | Physical file number |
| `uploadedAt` | Timestamptz | Default now() | Upload timestamp |

**Indexes:** `idx_dms_parcel` (parcelId), `idx_dms_case` (caseId)

## 6.3 Statutory Booklet Records

### 6.3.1 CeilingRecord (Booklet 6 - Land Ceiling)
Tracks ceiling surplus allotment under Maharashtra Agricultural Land Ceiling Act 1961.

### 6.3.2 BhudanRecord (Booklet 12 - Bhoodan/Gramdan)
Tracks land donated under Bhoodan and Gramdan movements.

### 6.3.3 TribalRecord (Booklet 9 - Tribal Lands)
Tracks tribal land transfers under MLRC Sections 36/36A.

### 6.3.4 Tenancy89ARecord (Booklet 18 - Tenancy Act Sec 89/89A)
Tracks company/non-farmer land holdings under Tenancy Act.

## 6.4 Authentication & RBAC Models

### 6.4.1 Role
| Field | Type | Description |
|-------|------|-------------|
| `slug` | VarChar(64) UK | Role slug (superadmin, sdo, officer, talathi, etc.) |
| `name` | VarChar(128) | Display name |
| `nameMr` | VarChar(128) | Marathi display name |
| `hierarchyLevel` | Int | Hierarchy level (100 = highest) |
| `jurisdictionScope` | JurisdictionScope | DISTRICT / SUBDIVISION / TALUKA / CIRCLE / VILLAGE |
| `isSystem` | Boolean | System role (non-deletable) |
| `isWildcard` | Boolean | Superadmin wildcard access |
| `isActive` | Boolean | Active status |

### 6.4.2 Permission
| Field | Type | Description |
|-------|------|-------------|
| `key` | VarChar(128) UK | Permission key (e.g., `parcel.view`, `case.order`) |
| `module` | VarChar(64) | Module grouping |
| `labelEn` / `labelMr` | VarChar(255) | Bilingual labels |
| `description` | Text | Description |

### 6.4.3 User
| Field | Type | Description |
|-------|------|-------------|
| `fullName` | VarChar(255) | Officer full name |
| `email` | VarChar(255) UK | Login email |
| `mobile` | VarChar(20) UK | Login mobile |
| `passwordHash` | VarChar(512) | Bcrypt hash |
| `role` | UserRole | Legacy enum |
| `roleId` | UUID | FK → Role |
| `taluka` | VarChar(64) | Primary taluka jurisdiction |
| `subdivision` | VarChar(128) | Sub-division (for SDO) |
| `assignedTalukas` | String[] | Array of assigned talukas |
| `assignedCircles` | String[] | Array of assigned circles |
| `assignedVillages` | String[] | Array of assigned villages |
| `designation` | VarChar(128) | Official title |
| `isActive` | Boolean | Active status |
| `approvalStatus` | VarChar(24) | PENDING / APPROVED / REJECTED |
| `tokenVersion` | Int | Default 1, incremented on role change |
| `consentGiven` | Boolean | DPDPA consent |
| `lastLoginAt` | Timestamptz | Last login |

### 6.4.4 Session & AuditLog
- **Session**: JWT token storage with IP, userAgent, expiry
- **AuditLog**: Tamper-evident log with userId, action, entityType, entityId, previousData, newData, IP, userAgent

## 6.5 Enumerations

### TenureClass
| Value | Marathi | Description |
|-------|---------|-------------|
| `BHOGVATDAR_CLASS_1` | भोगवटादार वर्ग-१ | Freehold, unrestricted transfer |
| `BHOGVATDAR_CLASS_2` | भोगवटादार वर्ग-२ | Restricted tenure, Collector sanction required |
| `SARKAR_SHASAN` | शासकीय / शासन | State Government land |
| `DEVASTHAN_INAM` | देवस्थान / इनाम | Religious endowment land |
| `FOREST_JANGAL` | वन जमीन | Forest land |

### ViolationType
| Value | Marathi | MLRC Section |
|-------|---------|-------------|
| `SHARTBHANG` | शर्तभंग | Sec 36, 36A, 44 |
| `TRIBAL_LAND_VIOLATION` | आदिवासी जमीन हस्तांतरण | Sec 36, 36A |
| `UNAUTHORIZED_NA_CONVERSION` | विनापरवानगी अ.कृ. वापर | Sec 42, 44, 45, 47 |
| `ENCROACHMENT` | गायराण/शासकीय अतिक्रमण | Sec 50-54 |
| `POKALIST_NONDI` | पोकळीस्त नोंदी | Revenue circulars |
| `GOVERNMENT_NAME_MISSING` | शासन नाव वगळणे | - |

### EnforcementStatus (Workflow)
`FLAGGED_IN_AUDIT` → `FIELD_PANCHNAMA_COMPLETED` → `NOTICE_ISSUED` → `HEARING_SCHEDULED` → `FINAL_ORDER_PASSED` → `RECTIFIED_7_12` (or `DISMISSED`)

### DMSDocType
`OLD_7_12_ARCHIVE`, `FERFAR_REGISTER_COPY`, `FIELD_PANCHNAMA`, `SDO_ORDER`, `COLLECTOR_ORDER`, `SHOW_CAUSE_NOTICE`

### UserRole
`SUPERADMIN`, `COLLECTOR`, `SUB_COLLECTOR`, `SDO`, `TEHSILDAR`, `NAIB_TEHSILDAR`, `CIRCLE_OFFICER`, `TALATHI`, `CITIZEN`

### JurisdictionScope
`DISTRICT`, `SUBDIVISION`, `TALUKA`, `CIRCLE`, `VILLAGE`

### PermissionEffect
`GRANT`, `REVOKE`

---

# 7. Data Storage Architecture

## 7.1 Relational Data Storage (PostgreSQL / Neon)

The platform uses **PostgreSQL 15+** hosted on **Neon Cloud** as the primary relational database:

| Aspect | Implementation |
|--------|----------------|
| **Primary Keys** | UUIDv4 via `gen_random_uuid()` (pgcrypto extension) |
| **Connection** | Prisma ORM with `@neondatabase/serverless` adapter over WebSocket (port 443) |
| **Connection Pooling** | Neon serverless pooler (bypasses port 5432 ISP/firewall blocks) |
| **SSL/TLS** | `sslmode=require` enforced |
| **Indexes** | B-tree on high-frequency search vectors (taluka, villageCode, gatNumber, tenureClass, dispute flag); GIN on JSONB metadata |
| **Cascading** | `onDelete: Cascade` for parcel → history/cases/documents; `onDelete: SetNull` for optional document links |
| **Timestamps** | `createdAt` (default now()) + `updatedAt` (auto-updated) on all models |
| **BigInt Serialization** | Custom `BigInt.prototype.toJSON` for `fileSizeBytes` |

## 7.2 Document Storage (Hybrid DMS)

The Document Management System (DMS) uses a **dual-coordinate storage model**:

### 7.2.1 Digital Storage (Primary: Google Cloud Storage; Fallback: Cloudinary)

```
Storage Priority: GCS → Cloudinary → Simulated (dev)
```

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Primary | Google Cloud Storage (GCS) | Bucket: `chanda-collectorate-records` |
| Fallback | Cloudinary | Folder: `chanda_land_dms` |
| Upload Method | Memory buffer stream (Multer memoryStorage) | Direct streaming to object storage |
| File Size Limit | 25 MB | Multer + route-level limits |
| MIME Whitelist | PDF, JPEG, PNG, TIFF, XLSX, XLS | Security filtering |
| Access | Signed URLs (15-minute expiry) | Time-limited private document access |

### 7.2.2 Physical Storage Coordinates

Each `DmsDocument` record stores physical Collectorate Record Room coordinates:

| Field | Description | Example |
|-------|-------------|---------|
| `recordRoomRackNo` | रॅक क्र. (Rack Number) | `RACK-C-14` |
| `recordRoomBundleNo` | गठ्ठा क्र. (Bundle Number) | `BUNDLE-89` |
| `fileNumber` | फाईल क्र. (File Number) | `REV/WAR/1950/42` |

This bidirectional link allows officers to retrieve physical paper records in under 3 minutes during judicial appeals or RTI audits.

## 7.3 Data Flow & Storage Summary

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         DATA STORAGE LAYERS                                  │
├─────────────────────┬───────────────────────────────────────────────────────┤
│  Layer              │  Technology          │  Stores                         │
├─────────────────────┼───────────────────────────────────────────────────────┤
│  Relational DB      │  PostgreSQL 15+      │  Parcels, histories, cases,     │
│  (Neon Cloud)       │  Prisma ORM          │  hearings, documents metadata,  │
│                     │  UUIDv4 + pgcrypto   │  users, roles, permissions,     │
│                     │                      │  sessions, audit logs, rollups  │
├─────────────────────┼───────────────────────────────────────────────────────┤
│  Object Storage     │  GCS / Cloudinary    │  Scanned PDFs, images, Excel    │
│  (Digital Vault)    │  Signed URLs         │  booklets, 7/12 extracts        │
├─────────────────────┼───────────────────────────────────────────────────────┤
│  Physical Vault     │  District Record     │  Paper files indexed by         │
│  (Analog)           │  Room Coordinates    │  Rack / Bundle / File Number    │
├─────────────────────┼───────────────────────────────────────────────────────┤
│  Client Cache       │  localStorage /      │  JWT token, SWR API responses,  │
│  (Frontend)         │  sessionStorage      │  Goshwara edits (offline)       │
└─────────────────────┴───────────────────────────────────────────────────────┘
```

---

# 8. Authentication, Authorization & RBAC

## 8.1 Authentication Flow

1. **Login**: Officer submits email/mobile + password → `POST /api/auth/login`
2. **Validation**: Bcrypt password comparison + approval status check (PENDING/REJECTED blocked)
3. **Token**: JWT signed with `JWT_SECRET`, expiry 8h (officer) / 24h (citizen)
4. **Session**: Session record stored in PostgreSQL; user cache seeded for 0ms subsequent requests
5. **Middleware**: `authenticate` verifies JWT, checks tokenVersion (instant revocation on role change), attaches enriched `req.user` with RBAC context
6. **Logout**: `POST /api/auth/logout` deletes session, invalidates cache

## 8.2 Role-Based Access Control (RBAC)

### Default Roles (Hierarchy)

| Role | Slug | Hierarchy | Jurisdiction | Wildcard | Key Permissions |
|------|------|-----------|-------------|----------|-----------------|
| Collector (Superadmin) | `superadmin` | 100 | DISTRICT | Yes | All permissions |
| Admin (Sub-Collector) | `admin` | 80 | DISTRICT | No | parcel CRUD, prapatra CRUD, drive sync, user/role view, audit |
| SDO | `sdo` | 85 | SUBDIVISION | No | parcel view, prapatra view/export, case CRUD/order, document CRUD, audit |
| Officer (Tehsildar) | `officer` | 70 | TALUKA | No | parcel view/edit, prapatra CRUD, booklet edit, case CRUD/order, document CRUD |
| Naib Tehsildar | `naib_tahasildar` | 55 | TALUKA | No | parcel view/edit, prapatra view/export, booklet edit, case view/hearing/order, document CRUD |
| Circle Officer | `circle_officer` | 45 | CIRCLE | No | parcel view/edit, prapatra view, case view/hearing, document view/upload |
| Talathi | `talathi` | 35 | VILLAGE | No | parcel view/create/edit, prapatra view/upload, case view, document view/upload |
| Data Operator | `data_operator` | 30 | TALUKA | No | parcel view/create/edit, prapatra view/export/upload, drive view/pull, case view, document CRUD |
| Viewer (Auditor) | `viewer` | 10 | DISTRICT | No | parcel view, prapatra view/export, case view, document view, audit view, district access |

### Permission Catalog (25 granular permissions)

**Parcels:** `parcel.view`, `parcel.create`, `parcel.edit`
**Prapatra:** `prapatra.view`, `prapatra.export`, `prapatra.upload`, `prapatra.rollup_edit`
**Booklets:** `booklet.edit`
**Village:** `village.purge`
**Drive:** `drive.view`, `drive.pull`, `drive.push`, `drive.edit_sheet`
**Cases:** `case.view`, `case.create`, `case.hearing`, `case.order`
**Documents:** `document.view`, `document.upload`
**Admin:** `user.view`, `user.manage`, `role.view`, `role.manage`, `audit.view`, `district.all_talukas`

### Jurisdiction Scoping

Users are scoped by `jurisdictionScope`:
- **DISTRICT**: All 15 talukas (Collector, Admin, Viewer)
- **SUBDIVISION**: Assigned sub-division talukas (SDO)
- **TALUKA**: Assigned taluka(s) (Tehsildar, Naib, Data Operator)
- **CIRCLE**: Assigned revenue circles (Circle Officer)
- **VILLAGE**: Assigned villages (Talathi)

The `buildParcelJurisdictionWhere()` function constructs Prisma `where` clauses that automatically filter queries by user jurisdiction, preventing cross-scope data leakage.

## 8.3 DPDPA 2023 Compliance

| Right | Section | Endpoint |
|-------|---------|----------|
| Right to Information & Data Portability | Sec 11 | `GET /api/auth/dpdpa/export` |
| Right to Correction and Erasure | Sec 12 | `POST /api/auth/dpdpa/erasure-request` |
| Consent Management | - | `consentGiven`, `consentAt`, `consentVersion` on User model |

---

# 9. RESTful API Reference

**Base URL:** `http://localhost:5000` (development) / `https://chandrapur.vercel.app` (production)
**Auth:** Bearer JWT in `Authorization` header (except public endpoints)
**Rate Limits:** Auth: 20 req/15min; Reports: 120 req/min

## 9.1 System & Health

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/` / `/api` | No | API metadata & endpoint directory |
| GET | `/api/health` | No | Health check for load balancer |

## 9.2 Authentication

| Method | Endpoint | Auth | Description | Body |
|--------|----------|------|-------------|------|
| POST | `/api/auth/login` | No | Officer login (email/mobile + password) | `{identifier, password}` |
| POST | `/api/auth/self-register` | No | Public officer registration (PENDING approval) | `{fullName, email, mobile, password, roleId, ...}` |
| POST | `/api/auth/register` | Yes (`user.manage`) | Admin provisioning of officer accounts | `{fullName, email, password, role, ...}` |
| GET | `/api/auth/me` | Yes | Current user profile with RBAC | - |
| POST | `/api/auth/logout` | Yes | Invalidate session | - |
| PUT | `/api/auth/profile` | Yes | Update profile | `{fullName, mobile, email, designation}` |
| POST | `/api/auth/change-password` | Yes | Change password | `{currentPassword, newPassword}` |
| GET | `/api/auth/registration-options` | No | Roles, subdivisions, talukas for registration | - |
| GET | `/api/auth/dpdpa/export` | Yes | Data export (DPDPA Sec 11) | - |
| POST | `/api/auth/dpdpa/erasure-request` | Yes | Erasure request (DPDPA Sec 12) | `{reason}` |

## 9.3 Land Parcels & Provenance

| Method | Endpoint | Auth | Permission | Description |
|--------|----------|------|------------|-------------|
| GET | `/api/parcels` | Yes | `parcel.view` | Filterable, paginated parcel registry |
| POST | `/api/parcels` | Yes | `parcel.create` | Create single parcel |
| GET | `/api/parcels/:upi/trace` | Yes | `parcel.view` | 360° provenance trace (backward + forward + docs) |
| GET | `/api/parcels/:upi/export-pdf` | Yes | `parcel.view` | Export parcel dossier PDF |
| PATCH | `/api/parcels/:upi` | Yes | `parcel.edit` | Update parcel + backward history + forward case |
| PUT | `/api/parcels/:upi` | Yes | `parcel.edit` | Alias for PATCH |
| POST | `/api/parcels/bulk-upload` | Yes | `prapatra.upload` | Bulk Excel ingestion (multipart) |
| GET | `/api/parcels/sample-template` | No | - | Download sample Excel template |
| GET | `/api/parcels/villages` | No | - | Get villages for taluka |

**Query params for GET /api/parcels:** `taluka`, `villageCode`, `villageName`, `village`, `tenureClass`, `hasActiveDispute`, `search`, `bookletCategory`, `prapatraCategory`, `booklet`, `sortBy`, `sortOrder`, `page`, `limit` (max 500, or 'all' for 2000)

**Query params for GET /api/parcels/:upi/trace:** `refresh` (force refresh cache)

## 9.4 Quasi-Judicial Cases

| Method | Endpoint | Auth | Permission | Description |
|--------|----------|------|------------|-------------|
| GET | `/api/cases` | Yes | `case.view` | Filterable cases with pagination + stats |
| POST | `/api/cases` | Yes | `case.create` | Create new enforcement case |
| POST | `/api/cases/:id/hearings` | Yes | `case.hearing` | Add hearing proceedings log |
| PATCH | `/api/cases/:id/status` | Yes | `case.order` | Update status / Shasan Jama / final order |

**Body POST /api/cases:** `{parcelId, caseNumber, violationType, encroachedAreaHa, occupantName, prapatraCategory, investigatingOfficer, showCauseNoticeDate}`
**Body POST /api/cases/:id/hearings:** `{hearingDate, authority, proceedingsLog, nextHearingDate}`
**Body PATCH /api/cases/:id/status:** `{status, isRepossessedToGovt, finalOrderDetails, orderDate}`

**Query params for GET /api/cases:** `search`, `violationType`, `status`, `taluka`, `village`, `villageName`, `isRepossessedToGovt`, `page`, `limit`, `refresh`

## 9.5 Document Management (DMS)

| Method | Endpoint | Auth | Permission | Description |
|--------|----------|------|------------|-------------|
| POST | `/api/documents/upload` | Yes | `document.upload` | Upload document (Cloudinary/GCS + rack coords) |
| GET | `/api/documents` | Yes | `document.view` | List documents with filtering + pagination |
| GET | `/api/documents/:id/signed-url` | Yes | `document.view` | Generate 15-min signed URL |

**Body POST /api/documents/upload (multipart):** `file`, `title`, `docType`, `parcelId`, `caseId`, `backwardHistoryId`, `rackNo`, `bundleNo`, `fileNo`

**Query params for GET /api/documents:** `parcelId`, `caseId`, `docType`, `search`, `page`, `limit`

## 9.6 Reports & Prapatra-3

| Method | Endpoint | Auth | Permission | Description |
|--------|----------|------|------------|-------------|
| GET | `/api/reports/prapatra-3` | Yes | `prapatra.export` | Stream download 13-column Prapatra-3 Excel |
| GET | `/api/reports/prapatra-3/preview` | Yes | `prapatra.view` | JSON preview for UI tables |

**Query params:** `taluka`, `violationType`, `status`, `prapatraCategory`, `limit`

## 9.7 Prapatra 1-5 & Booklets (Statutory Audit)

| Method | Endpoint | Auth | Permission | Description |
|--------|----------|------|------------|-------------|
| GET | `/api/prapatra/summary` | No | - | District-wide summary KPIs |
| GET | `/api/prapatra/villages` | No | - | Villages for taluka |
| GET | `/api/prapatra/circles` | No | - | Revenue circles for taluka |
| GET | `/api/prapatra/categories` | No | - | 17 booklet categories + 46 checklist points |
| GET | `/api/prapatra/:id` | Yes | `prapatra.view`/`prapatra.export` | Prapatra 1-17 in JSON/Excel/PDF |
| POST | `/api/prapatra/upload` | Yes | `prapatra.upload` | Upload 1-45 checkpoint Excel workbook |
| POST | `/api/prapatra/inspect-diff` | Yes | `prapatra.upload` | Pre-flight diff inspection |
| POST | `/api/prapatra/village/purge` | Yes | `village.purge` | Purge village data (destructive) |
| PUT | `/api/prapatra/rollup/:id` | Yes | `prapatra.rollup_edit` | Edit village rollup |
| POST | `/api/prapatra/renumbering-parcha/export-excel\|pdf` | Yes | `prapatra.export` | Export renumbering parcha |
| POST | `/api/prapatra/goshwara/export-excel\|pdf` | Yes | `prapatra.export` | Export goshwara rollup |

## 9.8 Booklets 1-4 (Ceiling, Bhudan, Tribal, Tenancy 89A)

| Method | Endpoint | Auth | Permission | Description |
|--------|----------|------|------------|-------------|
| GET | `/api/booklets/preview` | Yes | `prapatra.view` | Booklet preview JSON |
| GET | `/api/booklets/export-excel` | Yes | `prapatra.export` | Export booklet Excel |
| GET | `/api/booklets/export-pdf` | Yes | `prapatra.export` | Export booklet PDF |
| POST | `/api/booklets/record` | Yes | `booklet.edit` | Create/update booklet record |

**Types:** `ceiling`, `bhudan`, `tribal`, `tenancy89a`

## 9.9 Analytics

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/analytics/summary` | Yes | Dashboard KPIs, violation rollup, tenure breakdown, taluka distribution |

**Query params:** `taluka`, `refresh`

## 9.10 Google Drive Sync

| Method | Endpoint | Auth | Permission | Description |
|--------|----------|------|------------|-------------|
| GET | `/api/drive-sync/status` | Yes | `drive.view` | Drive API connection status |
| GET | `/api/drive-sync/scan` | Yes | `drive.view` | Scan Drive folder hierarchy |
| POST | `/api/drive-sync/pull` | Yes | `drive.pull` | Pull village from Drive to portal DB |
| POST | `/api/drive-sync/push` | Yes | `drive.push` | Push portal changes to Drive |
| POST | `/api/drive-sync/add-column` | Yes | `drive.edit_sheet` | Add column to Drive sheet |
| POST | `/api/drive-sync/add-row` | Yes | `drive.edit_sheet` | Add row to Drive sheet |

## 9.11 RBAC (Role-Based Access Control)

| Method | Endpoint | Auth | Permission | Description |
|--------|----------|------|------------|-------------|
| GET | `/api/rbac/bootstrap` | Yes | role/view \| user/view | Bootstrap: permissions + roles + users |
| GET | `/api/rbac/permissions` | Yes | role/view \| user/view | Permission catalog |
| GET | `/api/rbac/roles` | Yes | role/view \| user/view | List roles |
| POST | `/api/rbac/roles` | Yes | `role.manage` | Create role |
| PATCH | `/api/rbac/roles/:id` | Yes | `role.manage` | Update role |
| DELETE | `/api/rbac/roles/:id` | Yes | `role.manage` | Delete role |
| GET | `/api/rbac/users` | Yes | user/view | List users |
| POST | `/api/rbac/users` | Yes | `user.manage` | Create user |
| PATCH | `/api/rbac/users/:id` | Yes | `user.manage` | Update user |
| POST | `/api/rbac/users/:id/approve` | Yes | `requireSuperadmin` | Approve user |
| POST | `/api/rbac/users/:id/reject` | Yes | `requireSuperadmin` | Reject user |
| GET | `/api/rbac/audit-logs` | Yes | `audit.view` | Audit trail |

---

# 10. Data Flow Diagrams

## 10.1 Parcel Ingestion Flow (Bulk Excel Upload)

```mermaid
flowchart TD
    A["Talathi uploads village Excel (.xlsx)"] --> B["Multer memoryStorage, 25MB cap, MIME check"]
    B --> C{"Is Prapatra booklet?<br/>(detects '1 to 45', 'तपासणी')"}
    C -->|Yes| D["Route to Prapatra ingestion pipeline"]
    C -->|No| E["ExcelJS streaming row parser"]
    E --> F["Normalize tenure strings<br/>(Marathi/English to TenureClass enum)"]
    F --> G["Generate UPI<br/>MH-CHA-TAL-VIL-GAT-HIS"]
    G --> H["Jurisdiction check<br/>userCanAccessTaluka"]
    H -->|Denied| I["403 Forbidden"]
    H -->|Allowed| J["prisma.landParcel.createMany<br/>skipDuplicates: true"]
    J --> K["Update PrapatraRollups<br/>village + taluka totals"]
    K --> L["Audit log: BULK_UPLOAD_PARCELS"]
    L --> M["Invalidate caches<br/>(parcel, case, analytics)"]
    M --> N["Response: {insertedCount, skippedDuplicates, errors}"]
    D --> N
```

## 10.2 Quasi-Judicial Case Lifecycle

```mermaid
stateDiagram-v2
    [*] --> FLAGGED_IN_AUDIT: Audit/Prapatra flags violation
    FLAGGED_IN_AUDIT --> FIELD_PANCHNAMA_COMPLETED: Spot inspection by Talathi/CO
    FIELD_PANCHNAMA_COMPLETED --> NOTICE_ISSUED: Show-cause notice served
    NOTICE_ISSUED --> HEARING_SCHEDULED: Hearing scheduled in SDO/Tehsildar court
    HEARING_SCHEDULED --> FINAL_ORDER_PASSED: Quasi-judicial order passed
    FINAL_ORDER_PASSED --> RECTIFIED_7_12: Mutation certified, 7/12 updated
    FINAL_ORDER_PASSED --> DISMISSED: Cleared after valid sanctions
    RECTIFIED_7_12 --> [*]: Case closed
    DISMISSED --> [*]: Case closed
    
    note right of FINAL_ORDER_PASSED: Shasan Jama (शासन जमा)<br/>isRepossessedToGovt = true<br/>tenureClass to SARKAR_SHASAN
```

## 10.3 Document Upload & Retrieval Flow

```mermaid
flowchart TD
    A["Officer selects file + metadata"] --> B["Multer: file buffer, MIME whitelist"]
    B --> C{"isGCSConfigured?"}
    C -->|Yes| D["Upload to GCS<br/>documents/{taluka}/{village}/{gat}/{file}"]
    C -->|No| E["Upload to Cloudinary<br/>folder: chanda_land_dms"]
    D --> F["storageUrl = gs://bucket/path"]
    E --> F["storageUrl = cloudinary secure_url"]
    F --> G["Create DmsDocument record<br/>cloudinaryPublicId, storageUrl,<br/>rackNo, bundleNo, fileNo"]
    G --> H["Audit log: UPLOAD_DOCUMENT"]
    H --> I["Return document metadata"]
    
    J["Officer requests signed URL<br/>GET /api/documents/:id/signed-url"] --> K["Fetch DmsDocument"]
    K --> L{"GCS path?"}
    L -->|Yes| M["Generate signed URL, 15-min expiry"]
    L -->|No| N["Return Cloudinary URL directly"]
    M --> O["Return signedUrl to frontend"]
    N --> O
```

## 10.4 Prapatra-3 Report Generation Flow

```mermaid
flowchart TD
    A["Officer requests Prapatra-3<br/>GET /api/reports/prapatra-3"] --> B["Rate limit: 120 req/min"]
    B --> C["Query forward_enforcement_cases<br/>with parcel + backwardHistories(1950) + documents"]
    C --> D["Map to 13 statutory columns"]
    D --> E["ExcelJS streaming workbook generation"]
    E --> F["Formula injection sanitization<br/>(neutralize =, +, -, @)"]
    F --> G["Stream XLSX to HTTP response"]
    G --> H["Content-Disposition: attachment<br/>Prapatra-3_Chandrapur_{taluka}_{date}.xlsx"]
    
    I["Preview: GET /api/reports/prapatra-3/preview"] --> C
```

## 10.5 Analytics Summary Query (Single-Pass CTE)

```mermaid
flowchart TD
    A["GET /api/analytics/summary?taluka=X"] --> B["Single-pass PostgreSQL CTE query"]
    B --> C1["lp_base: parcel counts, area, villages"]
    B --> C2["lp_tenure: tenure distribution"]
    B --> C3["fec_filtered: cases joined with parcels"]
    B --> C4["fec_summary: violations, hearings, repossessed"]
    B --> C5["fec_by_type: violation type breakdown"]
    B --> C6["fec_by_status: status distribution"]
    B --> C7["class2_to_1: Class-2 to Class-1 conversions"]
    B --> C8["taluka_lp: per-taluka rollup"]
    B --> C9["top_lp: top 25 parcels by area"]
    B --> C10["historicalTimeline: 1950 epochs + 2026 current"]
    B --> C11["recentHearings: latest 5 hearings"]
    B --> C12["featuredDispute: top dispute parcel"]
    C1 --> D["Aggregate into single JSON response"]
    C2 --> D
    C3 --> D
    C4 --> D
    C5 --> D
    C6 --> D
    C7 --> D
    C8 --> D
    C9 --> D
    C10 --> D
    C11 --> D
    C12 --> D
    D --> E["In-memory SWR cache (5 min fresh / 60 min stale)"]
    E --> F["Return to frontend"]
```

---

# 11. Frontend Architecture & Routes

## 11.1 Frontend Routes

| Route | Page | Module | Description |
|-------|------|--------|-------------|
| `/` | `page.jsx` | Public | Landing page with hero banner, taluka slider, provenance showcase |
| `/dashboard` | `dashboard/page.jsx` | Module 2 | Executive Revenue Dashboard with KPIs, charts, taluka filter |
| `/parcels` | `parcels/page.jsx` | Module 3 | Parcel Explorer with filters, 360° trace drawer, booklet categories |
| `/parcels/:upi/trace` | (drawer) | Module 3 | 360° Parcel Trace Drawer (overlay) |
| `/cases` | `cases/page.jsx` | Module 4 | Quasi-Judicial Cases & Hearings with KPI cards |
| `/documents` | `documents/page.jsx` | Module 5 | Collectorate DMS Digital Vault & Rack Coordinates |
| `/bulk-upload` | `bulk-upload/page.jsx` | Module 6 | Village Excel Ingestion (Prapatra 1-45, parcel list, Drive sync) |
| `/reports` | `reports/page.jsx` | Module 7 | Prapatra-3 Export, Booklets 1-4, Goshwara, Renumbering Parcha, 46-point checklist |
| `/settings` | `settings/page.jsx` | RBAC | User/role management, RBAC panel |
| `/dpdpa` | `dpdpa/page.jsx` | Compliance | DPDPA 2023 data rights |
| `/glossary` | `glossary/page.jsx` | Reference | Revenue terminology glossary |
| `/privacy-policy` | `privacy-policy/page.jsx` | Legal | Privacy policy |
| `/terms` | `terms/page.jsx` | Legal | Terms of service |
| `/accessibility-statement` | `accessibility-statement/page.jsx` | Legal | WCAG 2.1 AA compliance |

## 11.2 Frontend Components

| Component | Location | Purpose |
|-----------|----------|---------|
| `Navbar.jsx` | `components/` | Collectorate header with live service indicators |
| `Sidebar.jsx` | `components/` | Collapsible navigation |
| `PortalLayout.jsx` | `components/` | Main layout wrapper |
| `MetricCard.jsx` | `components/` | Reusable stat card with trend badges |
| `ParcelTraceDrawer.jsx` | `components/` | 360° historical timeline & enforcement view |
| `DocUploadModal.jsx` | `components/` | DMS upload modal (Cloudinary + rack/bundle) |
| `AddHearingModal.jsx` | `components/` | Schedule SDO/Tehsildar hearing modal |
| `ShasanJamaModal.jsx` | `components/` | Government repossession modal |
| `EditParcelModal.jsx` | `components/` | Edit parcel & 46 audit checkpoints |
| `AuthContext.jsx` | `components/` | Authentication context provider |
| `LanguageContext.jsx` | `components/` | English/Marathi bilingual provider |
| `RbacManagementPanel.jsx` | `components/` | Role & user management UI |
| `GoogleDriveSyncPanel.jsx` | `components/` | Google Drive sync status & operations |
| `RenumberingParchaView.jsx` | `components/` | Renumbering parcha data view |
| `SearchableSelect.jsx` | `components/` | Searchable dropdown component |
| `Pagination.jsx` | `components/` | Pagination control |
| `RouteGuard.jsx` | `components/` | Route protection based on permissions |
| `ErrorBoundary.jsx` | `components/` | React error boundary |
| `AccessibilityBar.jsx` | `components/` | WCAG accessibility toolbar |
| `CookieConsentBanner.jsx` | `components/` | Cookie consent |
| `ChandrapurGisMap.jsx` | `components/` | GIS map visualization |
| `ArchivalDocumentViewer.jsx` | `components/` | Document viewer with signed URLs |

## 11.3 Frontend API Client (`api.js`)

The frontend uses a centralized `api.js` client with:
- **SWR (Stale-While-Revalidate) cache**: 2 min fresh / 15 min stale client-side
- **Request deduplication**: In-flight GET request dedup for parallel triggers
- **Auth headers**: Automatic Bearer token injection from localStorage
- **Cache invalidation**: `invalidateClientCache()` on mutations
- **Prefetching**: Background prefetch for instant filter/tab clicks
- **Binary downloads**: Blob-based Excel/PDF downloads with auto-filename

---

# 12. Security Architecture & Compliance

## 12.1 Security Layers

```mermaid
graph TD
    subgraph Security_Perimeter["Application Security Architecture"]
        WAF["Govt Web Application Firewall (WAF)"]
        TLS["TLS 1.3 / End-to-End HTTPS"]
        CORS["Environment-Strict CORS Whitelist<br/>(No wildcards)"]
        RATE["Rate Limiting<br/>(Auth: 20/15min, Reports: 120/min)"]
        INPUT["Input Validation & File Size Caps<br/>(25MB Excel, 15MB scans)"]
        ORM["Prisma Parameterized Query Engine<br/>(100% SQL Injection Protection)"]
        CSV["Excel Formula Injection Neutralization<br/>(Sanitizing =, +, -, @)"]
        DB["PostgreSQL with pgcrypto / Encrypted Vault"]
    end
    
    WAF --> TLS
    TLS --> CORS
    CORS --> RATE
    RATE --> INPUT
    INPUT --> ORM
    INPUT --> CSV
    ORM --> DB
```

## 12.2 Security Controls

| Control | Implementation |
|---------|---------------|
| **SQL Injection** | Prisma ORM parameterized queries; zero dynamic SQL concatenation (OWASP A03:2021) |
| **Excel Formula Injection** | `sanitizeCell()` regex neutralizes `=`, `+`, `-`, `@`, tab, CR prefixes in Prapatra-3 exports |
| **File Upload** | 25MB cap, MIME whitelist (PDF/JPEG/PNG/TIFF/XLSX/XLS), memory storage (no disk writes) |
| **CORS** | Strict origin whitelist; wildcard `*` explicitly rejected; Vercel preview optional |
| **Authentication** | JWT with expiry, bcrypt password hashing (12 rounds), tokenVersion instant revocation |
| **Authorization** | Granular RBAC with 25 permissions, jurisdiction scoping (District/Sub-div/Taluka/Circle/Village) |
| **Audit Trail** | Section 65B Indian Evidence Act compliant: userId, action, entityType, entityId, previousData, newData, IP, userAgent |
| **DPDPA 2023** | Data export (Sec 11), erasure request (Sec 12), consent management |
| **GIGW 3.0** | Guidelines for Indian Government Websites compliance |
| **CERT-In** | Cyber security guidelines for application development |

## 12.3 CORS Whitelist (Production)

```
https://bhulekh.pugarch.in
https://www.bhulekh.pugarch.in
https://chandrapur.vercel.app
https://chanda-eta.vercel.app
http://localhost:3000 (development)
http://127.0.0.1:3000 (development)
```

---

# 13. Deployment, DevOps & Sizing

## 13.1 Quickstart

### Backend (Port 5000)

```bash
cd backend
npm install
npx prisma db push          # Push Prisma schema to Neon PostgreSQL
node prisma/seed.js          # Seed RBAC roles, permissions & officer accounts
node server.js               # API running at http://localhost:5000
```

### Frontend (Port 3000)

```bash
cd frontend
npm install
npm run dev                  # Web portal at http://localhost:3000
```

### Both (Concurrent)

```bash
npm run dev                  # From root: launches backend + frontend concurrently
```

## 13.2 Environment Variables (`.env`)

```env
# Server
PORT=5000
NODE_ENV=development

# Database (Neon PostgreSQL)
DATABASE_URL="postgresql://user:pass@ep-xxx.region.neon.tech/neondb?sslmode=require"
DIRECT_URL="postgresql://user:pass@ep-xxx.region.neon.tech/neondb?sslmode=require"

# CORS
CORS_ORIGIN="http://localhost:3000,https://chandrapur.vercel.app"
ALLOW_VERCEL_PREVIEWS=true

# Cloudinary (DMS fallback)
CLOUDINARY_URL="cloudinary://key:secret@cloud"
CLOUDINARY_API_KEY="..."
CLOUDINARY_API_SECRET="..."
CLOUDINARY_CLOUD_NAME="..."
CLOUDINARY_FOLDER="chanda_land_dms"

# GCS (DMS primary)
GCP_PROJECT_ID="..."
GCS_BUCKET_NAME="chanda-collectorate-records"
GCP_KEY_FILE="path/to/service-account.json"
GCP_CREDENTIALS_JSON="..."

# JWT
JWT_SECRET="256-bit-random-secret"
JWT_EXPIRY_OFFICER="8h"
JWT_EXPIRY_CITIZEN="24h"
SESSION_MAX_AGE_MS=28800000

# Admin Seed
ADMIN_SEED_EMAIL="collector.chandrapur@maharashtra.gov.in"
ADMIN_SEED_PASSWORD="ChangeMe@2026"
```

## 13.3 Production Sizing (District-Scale: 15 Talukas, ~1,500 Villages)

| Tier | Component | Minimum | Recommended |
|------|-----------|---------|-------------|
| Web/App | Next.js 14 + Express.js | 4 vCPU, 8 GB RAM | 8 vCPU, 16 GB RAM (auto-scaling) |
| Database | PostgreSQL 15+ (SDC/MeghRaj) | 4 vCPU, 16 GB RAM, SSD | 8 vCPU, 32 GB RAM, NVMe SSD |
| Storage (DMS) | Object Store / SAN | 200 GB | 2 TB redundant SAN / Cloud |
| Network | Dedicated bandwidth | 20 Mbps lease line | 100 Mbps NIC Government Net |

## 13.4 Deployment Topologies

1. **State Data Centre (SDC) / MeghRaj (NIC/MahaGov Cloud):** Primary deployment on Government Cloud with PM2 or Kubernetes (Docker), NGINX reverse proxy with SSL termination and rate-limiting.
2. **Hybrid Cloud:** PostgreSQL on dedicated secure cluster; frontend and API as containerized services with automated health checks.

## 13.5 Build & Deploy Commands

```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Seed database
npm run db:seed

# Build frontend
npm run build

# Start production
npm start --prefix backend
npm start --prefix frontend
```

---

# 14. Operational Runbook

## 14.1 Daily Operations

### Database Backup
```bash
pg_dump -h $DB_HOST -U $DB_USER -d $DB_NAME -F c -b -v -f /backups/chanda_db_$(date +%Y%m%d).dump
```

### Prisma Schema Sync
```bash
npm run db:generate --prefix backend
npm run db:push --prefix backend
```

### Service Lifecycle
| Command | Purpose |
|---------|---------|
| `npm run dev` | Start all services (dev/staging) |
| `npm run build` | Production build |
| `npm run start --prefix backend` | Backend API direct launch |
| `npm start --prefix frontend` | Frontend direct launch |

## 14.2 Cache Invalidation Triggers

| Action | Caches Invalidated |
|--------|-------------------|
| Bulk parcel upload | parcel, case, analytics |
| Create/update parcel | parcel, case, analytics |
| Create case | case, parcel, analytics |
| Add hearing | case, analytics |
| Update case status | case, parcel, analytics |
| Upload document | (none - documents not cached) |
| User registration | RBAC bootstrap, permissions, roles, users |

## 14.3 Monitoring & Health

- `GET /api/health` - Basic health check
- `GET /api/auth/registration-options` - RBAC seed verification
- Request logging with unique `req.id` for every HTTP transaction
- Neon keep-alive ping every 4 minutes in development (prevents 5-min auto-suspend)
- Graceful shutdown on SIGTERM/SIGINT with database disconnect

## 14.4 Neon Cloud Keep-Alive

In development mode, the server pings `SELECT 1` every 4 minutes to prevent Neon's 5-minute auto-suspend, ensuring instant API responsiveness.

---

# 15. Taluka Administrative Reference (District Chandrapur)

| # | Taluka (मराठी) | Code | Sub-Division | Villages | Focus |
|---|----------------|------|-------------|----------|-------|
| 1 | चंद्रपूर (Chandrapur) | CHA | चंद्रपूर उपविभाग | 118 | District HQ, municipal area, industrial belt |
| 2 | वरोरा (Warora) | WAR | वरोरा उपविभाग | 135 | Agricultural & industrial belt, old survey inspection |
| 3 | बल्लारपूर (Ballarpur) | BAL | चंद्रपूर उपविभाग | 42 | Coal mines, railway junction, forest boundary |
| 4 | भद्रावती (Bhadravati) | BHA | वरोरा उपविभाग | 124 | Ordnance Factory, mines, Gairan land |
| 5 | राजुरा (Rajura) | RAJ | राजुरा उपविभाग | 104 | Cement industry, MLRC Sec 36/36A tribal area |
| 6 | मूल (Mul) | MUL | मूल उपविभाग | 107 | Rice bowl, irrigation canals, government land |
| 7 | चिमूर (Chimur) | CHM | चिमूर उपविभाग | 162 | Revolutionary land, Tadoba reserve boundary, forest rights |
| 8 | गोंडपिपरी (Gondpipri) | GON | राजुरा उपविभाग | 98 | Wardha-Wainganga confluence, border revenue circle |
| 9 | नागभीड (Nagbhid) | NAG | ब्रह्मपुरी उपविभाग | 126 | Railway junction, Ghodazari canal, irrigation |
| 10 | ब्रह्मपुरी (Bramhapuri) | BRA | ब्रह्मपुरी उपविभाग | 120 | Wainganga river basin, flood-prone, revenue circles |
| 11 | सिंदेवाही (Sindewahi) | SIN | ब्रह्मपुरी उपविभाग | 105 | Agricultural research center, forest land, Devasthan Inam |
| 12 | कोरपना (Korpana) | KOR | राजुरा उपविभाग | 112 | Tribal-majority (MLRC 36A), limestone belt |
| 13 | पोंभुर्णा (Pombhurna) | POM | मूल उपविभाग | 68 | Forest wealth, tribal lease, Gairan control |
| 14 | सावली (Saoli) | SAO | मूल उपविभाग | 94 | Tank irrigation, paddy cultivation, government revenue |
| 15 | जिवती (Jivati) | JIV | राजुरा उपविभाग | 87 | Manikgad hills, ultra-sensitive tribal area |

**Sub-Divisions:**
- Chandrapur Sub-Division: Chandrapur, Ballarpur
- Warora Sub-Division: Warora, Bhadravati
- Rajura Sub-Division: Rajura, Korpana, Jivati
- Brahmapuri Sub-Division: Brahmapuri, Nagbhid, Sindewahi
- Chimur Sub-Division: Chimur
- Mul Sub-Division: Mul, Saoli
- Gondpipri Sub-Division: Gondpipri, Pombhurna

---

# 16. Appendix: Revenue Glossary & MLRC Sections

## 16.1 Common Revenue Abbreviations

| Abbreviation | Full Form (Marathi) | Full Form (English) | MLRC Section |
|-------------|---------------------|---------------------|--------------|
| भो.व. १ | भोगवटादार वर्ग-१ | Occupant Class-1 (Freehold) | कलम २९(२) |
| भो.व. २ | भोगवटादार वर्ग-२ | Occupant Class-2 (Restricted) | कलम २९(३) |
| स.नं. | सर्वे नंबर | Survey Number | कलम ७९ ते ८८ |
| ग.नं. | गट नंबर | Gat / Group Number |土地 एकत्रीकरण कायदा |
| हि.नं. | हिस्सा नंबर | Sub-division (Hissa) Number | कलम ८५ |
| फे.नं. | फेरफार नंबर | Mutation Entry Number | कलम १४८ ते १५० |
| शासन जमा | शासन जमा | Resumption to State | कलम ३६अ(३), ५०-५४ |
| शर्तभंग | शर्तभंग | Breach of Allotment Conditions | कलम ३६, ३६अ, ४४ |
| पोकळीस्त नोंदी | पोकळीस्त नोंदी | Defunct Hollow Mutation Remarks | महसूल परिपत्रके |
| ७/१२ | सातबारा उतारा | 7/12 Extract (Record of Rights) | गाव नमुना ७/१२ नियम |
| गाव नमुना ६ | गाव नमुना ६ | Village Form VI (Mutation Register) | कलम १४८ ते १५० |

## 16.2 MLRC 1966 Key Sections

| Section | Subject | System Enforcement |
|---------|---------|-------------------|
| 7-8 | District Collector powers | Class-2 alienation sanction, NA orders, Shasan Jama |
| 9-13 | SDO powers | Quasi-judicial hearings, Shartbhang inquiries, mutation appeals |
| 10 | Tehsildar powers | Encroachment removal, succession cases, boundary disputes |
| 12 | Circle Officer powers | Mutation certification in Form VI |
| 15 | Talathi duties | Village registers 1-21, 7/12 updates, crop inspection |
| 29-30 | Tenure classification | Class-1 / Class-2 / Government validation |
| 36-36A | Tribal land protection | Non-tribal transfer prevention, restoration |
| 42-47 | NA Conversion | Unauthorized agricultural-to-non-agricultural use |
| 50-54 | Encroachment | Government/Gairan land eviction |
| 64-68 | Revenue assessment | Annual land revenue tax |
| 79-88 | Survey | Survey number assignment |
| 85 | Sub-division | Hissa number creation |
| 148-150 | Mutation | Form VI entries, death/heirship/name correction |
| 178-184 | Attachment | Revenue arrears seizure |

---

# Document Control

| Field | Value |
|-------|-------|
| Document Reference | GOM-CHN-REV-IT-2026-V1.0 |
| Classification | Official - Government Technical Use |
| Effective Date | September 2026 |
| Standard Baseline | Maharashtra Land Revenue Code (MLRC) 1966 / MeitY Guidelines |
| Approved By | IT & e-Governance Cell, Collectorate Chandrapur |
| Technical Standards | NIC / DIT Maharashtra Compliant |
| Document Status | Active & Validated |

---

**End of Documentation**

*This document covers the complete technical specification, database schema, API reference, architecture, data storage, security, and operational procedures for the Chandrapur Land Records & Governance Platform.*