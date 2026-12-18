import { cleanVillageName as canonicalClean } from '../utils/prapatraGenerator.js';
import ExcelJS from 'exceljs';
import path from 'path';

/**
 * Pure Node.js / JavaScript Prapatra & 46 Checkpoints Parser
 * Uses ExcelJS - 100% serverless compatible (works on Vercel without Python)
 */

export function cleanArea(val) {
  if (val === null || val === undefined) return 0.0;
  const s = String(val).trim();
  if (!s || ['-', '–', '—', '_', 'निरंक', 'नाही', 'None', 'nil', 'NIL', 'null'].includes(s)) {
    return 0.0;
  }
  const sClean = s.replace(/\s+/g, '').replace(/\.{2,}/g, '.');
  const match = sClean.match(/(\d+(?:\.\d+)?)/);
  if (match) {
    const num = parseFloat(match[1]);
    return isNaN(num) ? 0.0 : Math.round(num * 10000) / 10000;
  }
  return 0.0;
}

export function cleanSurveyNo(val) {
  if (val === null || val === undefined) return null;
  let s = String(val).trim();
  if (!s || ['-', '–', '—', '_', 'निरंक', 'नाही', 'None', 'nil', 'NIL', 'null'].includes(s)) {
    return null;
  }
  if (s.endsWith('.0')) {
    s = s.slice(0, -2);
  }
  // Remove trailing periods e.g. "1/2." -> "1/2" or "1/1.." -> "1/1"
  s = s.replace(/\.+$/, '').trim();
  const invalidWords = [
    'सक्षम', 'बंदी', 'आदिवासी', 'हस्तांतरण', 'परवानगी', 'जमीन', 'नियम',
    'तहसिलदार', 'माहिती', 'गोषवारा', 'स्वाक्षरी', 'दिनांक', 'प्रमाणन', 'अ.क्र'
  ];
  if (invalidWords.some(w => s.includes(w))) {
    return null;
  }
  return s.slice(0, 30);
}

export function normalizeTenure(val, otherRights = '', bandobastTenure = '', owner = '') {
  const s = String(val || '').trim();
  const ownerStr = String(owner || '').trim();
  const rightsStr = String(otherRights || '').trim();
  const bTenure = String(bandobastTenure || '').trim();

  if (['महाराष्ट्र शासन', 'सरकार', 'शासन', 'कालवा', 'तलाव', 'गायरान', 'सार्वजनिक', 'राखीव'].some(k => ownerStr.includes(k))) {
    return 'SARKAR_SHASAN';
  }
  if (['वन विभाग', 'वनविभाग', 'वन जमीन', 'वन खाते', 'सामाजिक वनीकरण'].some(k => ownerStr.includes(k) || s.includes(k))) {
    return 'FOREST_JANGAL';
  }
  if (s.includes('देवस्थान') || s.includes('इनाम') || ownerStr.includes('देवस्थान') || ownerStr.includes('मंदिर')) {
    return 'DEVASTHAN_INAM';
  }
  if (s.includes('2') || s.includes('२')) {
    return 'BHOGVATDAR_CLASS_2';
  }
  if (s.includes('1') || s.includes('१') || bTenure.includes('भूमिधारी') || bTenure.includes('भूमिस्वामी')) {
    return 'BHOGVATDAR_CLASS_1';
  }
  if (['आदिवासी', 'आदीवासी', '36', '३६', 'शर्तभंग', 'सक्षम प्राधिकारी'].some(k => rightsStr.includes(k))) {
    return 'BHOGVATDAR_CLASS_2';
  }
  return 'BHOGVATDAR_CLASS_1';
}

export function cleanVillageName(fname, sampleVillage) {
  if (sampleVillage && String(sampleVillage).trim().length > 2) {
    let cleanV = canonicalClean(sampleVillage);
    if (cleanV.length > 2 && !['-', '_', 'None', 'गावाचे नाव', '1', '2', 'नाही', 'अज्ञात गाव'].includes(cleanV)) {
      return cleanV.slice(0, 80);
    }
  }
  let v = canonicalClean(fname || 'गाव');
  return v.length > 1 ? v.slice(0, 60) : (fname ? canonicalClean(fname).slice(0, 60) : 'गाव');
}

const FOOTER_STOP_KEYWORDS = [
  'माहिती तयार करणाऱ्या',
  'माहिती तपासणी करणाऱ्या',
  'स्वाक्षरी तलाठी',
  'तलाठी स्वाक्षरी',
  'स्वाक्षरी मंडळ',
  'मंडळ अधिकारी स्वाक्षरी',
  'स्वाक्षरी तहसीलदार',
  'तहसीलदार स्वाक्षरी',
  '१ ते ४५ मुद्द्यांचा गोषवारा',
  '1 ते 45 मुद्द्यांचा गोषवारा',
  'प्रमाणित करण्यात येते'
];

const SUB_TYPE_NAMES = [
  'कुळ वहिवाट व शेतजमीन (विदर्भ/हैदराबाद) कायदा अन्वये कुळ घोषित केलेली जमीन',
  'इनाम व वतन जमिनी (देवस्थान जमिनी वगळुन) प्रकारातील जमिनी',
  'म.ज.म.अधि.1966 अंतर्गत विवीध योजनेअंतर्गत प्रदान/अतिक्रमण नियमानुकूल केलेल्या जमिनी (भूमिहीन, शेत मजूर, स्वातंत्र्य सैनिक इ.)',
  'म.ज.म.अधि.1966 अंतर्गत विवीध योजनेअंतर्गत प्रदान/अतिक्रमण नियमानुकूल केलेल्या जमिनी (गृहनिर्माण संस्था,औद्योगिक आस्थापना,शैक्षणिक संस्था,विशेष वसाहत,प्रकल्प इ.) प्रकारची जमिन',
  'महाराष्ट्र शेतजमिन कमाल धारणा अधिनियम 1961 अंतर्गत वाटप केलेल्या जमिनी',
  'महानगरपालिका, नगर पालिका व विविध प्राधिकरण यांच्या विकास आराखडयात समाविष्ट असलेल्या जमिनी अथवा ग्रामपंचायतकडे गुरचरण अथवा इतर प्रयोजनासाठी वर्ग केलेल्या जमिनी',
  'जमीन देवस्थान इनाम जमिनी',
  'आदिवासी खातेदारांचे मालकीच्या जमिनी',
  'महाराष्ट्र पुर्नवसन अधिनियम 1999 च्या कलम 16 अन्वये प्रदान केलेल्या जमिनी',
  'भाडेपट्टयाने दिलेली शासकीय जमिन',
  'भुदान व ग्रामदान अंतर्गत प्रदान केलेल्या जमिनी',
  'महाराष्ट्र खाजगी वने (संपादन) अधिनियम 1975 तसेच महाराष्ट्र शेतजमिन (जमिन धारणेची कमाल मर्यादा) अधिनियम 1961 अन्वये चौकशीसाठी प्रलंबित असलेल्या जमीन',
  'भुमीधारी हक्कान्वये प्राप्त झालेल्या जमिनी',
  'महाराष्ट्र शेतजमिन (जमिन धारणेची कमाल मर्यादा) अधिनियम 1961 अंतर्गत कमाल मर्यादेपेक्षा अधिक धारण करण्यास सुट दिलेल्या जमिनी',
  'वक्फ बोर्डाचे मालकीची जमीन',
  'भुसंपादन कायदयाअंतर्गत अधिग्रहित/राखीव जमीन'
];

/**
 * Validates that a Buffer is a valid .xlsx (ZIP) archive and extracts rawRows
 * in an isolated scope so the ExcelJS Workbook can be garbage-collected immediately.
 */
async function loadRawRowsFromWorkbook(input, sheetNameOverride = '') {
  if (Buffer.isBuffer(input)) {
    if (input.length < 4) {
      throw new Error('एक्सेल फाईल रिकामी किंवा अपूर्ण आहे (Empty or incomplete file).');
    }
    // Legacy .xls (OLE2 Compound Document: D0 CF 11 E0)
    if (input[0] === 0xd0 && input[1] === 0xcf && input[2] === 0x11 && input[3] === 0xe0) {
      throw new Error('जुनी .xls फाईल फॉरमॅट समर्थित नाही; कृपया ती .xlsx मध्ये रूपांतरित करा (Legacy .xls format is not supported, convert to .xlsx).');
    }
    // Valid .xlsx is a ZIP archive starting with 'PK' (0x50 0x4B)
    if (input[0] !== 0x50 || input[1] !== 0x4b) {
      throw new Error('अवैध किंवा खराब झालेली .xlsx फाईल (Not a valid .xlsx Excel archive).');
    }
  }

  const wb = new ExcelJS.Workbook();
  if (Buffer.isBuffer(input)) {
    await wb.xlsx.load(input);
  } else {
    await wb.xlsx.readFile(input);
  }

  const allSheetNames = wb.worksheets.map(w => w.name);
  if (allSheetNames.length === 0) {
    throw new Error('एक्सेल फाईलमध्ये कोणतीही शीट आढळली नाही.');
  }

  let targetSheet = wb.worksheets[0];
  if (sheetNameOverride) {
    const found = wb.worksheets.find(w => w.name.trim() === sheetNameOverride.trim());
    if (found) targetSheet = found;
  } else {
    for (const s of wb.worksheets) {
      const sTitle = s.name.trim();
      if (['7/12', 'तपासणी', 'मुद्दे', '1 to 45', '1 ते 45', 'Booklet', 'Master'].some(k => sTitle.includes(k))) {
        targetSheet = s;
        break;
      }
    }
  }

  const rawRows = [];
  const MAX_ROWS = 50000;
  targetSheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
    if (rowNumber > MAX_ROWS || !row.hasValues) return;

    // Pad with null rows if there were empty rows in between so row indices stay aligned
    while (rawRows.length < rowNumber - 1) {
      rawRows.push([]);
    }

    const rowValues = row.values || [];
    const maxCol = Math.min(60, rowValues.length - 1);
    const rowVals = [];
    for (let c = 1; c <= 60; c++) {
      if (c > maxCol || rowValues[c] === undefined || rowValues[c] === null) {
        rowVals.push(null);
        continue;
      }
      let cellVal = rowValues[c];
      if (cellVal && typeof cellVal === 'object') {
        if (cellVal instanceof Date) {
          const m = cellVal.getMonth() + 1;
          const d = cellVal.getDate();
          const cell = row.getCell(c);
          const numFmt = String(cell.numFmt || '').toLowerCase();
          if (numFmt.includes('m/d')) {
            cellVal = `${m}/${d}`;
          } else if (numFmt.includes('d/m')) {
            cellVal = `${d}/${m}`;
          } else {
            cellVal = (m <= 12 && d <= 31) ? `${m}/${d}` : `${d}/${m}`;
          }
        } else if (cellVal.richText) {
          cellVal = cellVal.richText.map(t => t.text).join('');
        } else if (cellVal.result !== undefined) {
          cellVal = cellVal.result;
        } else if (cellVal.text !== undefined) {
          cellVal = cellVal.text;
        }
      }
      if (typeof cellVal === 'string') {
        cellVal = cellVal.replace(/\u0000/g, '');
      }
      rowVals.push(cellVal !== null && cellVal !== undefined ? cellVal : null);
    }
    rawRows.push(rowVals);
  });

  // Explicitly release workbook references before returning
  const usedSheetName = targetSheet.name;
  wb.worksheets.length = 0;

  return { rawRows, allSheetNames, usedSheetName };
}

/**
 * Main Pure-JS Parser
 * @param {string|Buffer} input - File path or Buffer
 * @param {string} talukaOverride - e.g. "Korpana"
 * @param {string} originalFname - e.g. "हिरापुर साजा हिरापुर .xlsx"
 */
export async function parsePrapatraBuffer(input, talukaOverride = '', originalFname = '', sheetNameOverride = '') {
  const first = await loadRawRowsFromWorkbook(input, sheetNameOverride);
  const firstResult = parseRawRows(first.rawRows, first.allSheetNames, talukaOverride, originalFname);

  if (!sheetNameOverride && (!firstResult.parcels || firstResult.parcels.length === 0) && first.allSheetNames.length > 1) {
    for (const sName of first.allSheetNames) {
      if (sName === first.usedSheetName) continue;
      const next = await loadRawRowsFromWorkbook(input, sName);
      const nextResult = parseRawRows(next.rawRows, next.allSheetNames, talukaOverride, originalFname);
      if (nextResult.parcels && nextResult.parcels.length > 0) {
        return nextResult;
      }
    }
  }

  return firstResult;
}

function parseRawRows(rawRows, allSheetNames, talukaOverride = '', originalFname = '') {

  if (rawRows.length === 0) {
    return {
      success: true,
      villageName: cleanVillageName(originalFname, null),
      taluka: talukaOverride,
      sheetCount: allSheetNames.length,
      sheetNames: allSheetNames,
      detectedLayout: 'single_area',
      areaColumnsCount: 1,
      stats: getEmptyStats(),
      parcels: [],
      uniqueGatNumbers: []
    };
  }

  // 1. Locate Checkpoint Numbers Header Row (contains numbers 1, 2, 3... in columns >= 5)
  let numHeaderRowIdx = -1;
  let maxNumCount = 0;
  for (let rIdx = 0; rIdx < Math.min(8, rawRows.length); rIdx++) {
    let count = 0;
    for (let c = 5; c < 60; c++) {
      const val = String(rawRows[rIdx][c] || '').trim().replace('.0', '');
      if (/^\d+$/.test(val) && parseInt(val, 10) >= 1 && parseInt(val, 10) <= 46) {
        count++;
      }
    }
    if (count > maxNumCount && count >= 5) {
      maxNumCount = count;
      numHeaderRowIdx = rIdx;
    }
  }

  // 2. Map Checkpoints 1..46 to exact column indices
  const pointColMap = new Map();
  if (numHeaderRowIdx !== -1) {
    for (let c = 5; c < 60; c++) {
      const val = String(rawRows[numHeaderRowIdx][c] || '').trim().replace('.0', '');
      if (/^\d+$/.test(val)) {
        const pt = parseInt(val, 10);
        if (pt >= 1 && pt <= 46 && !pointColMap.has(pt)) {
          pointColMap.set(pt, c);
        }
      }
    }
  }

  // 3. Data start index (first row after headers where row is an actual parcel)
  let dataStartIdx = -1;
  const searchStart = numHeaderRowIdx !== -1 ? numHeaderRowIdx + 1 : 2;
  for (let idx = searchStart; idx < Math.min(searchStart + 8, rawRows.length); idx++) {
    const firstC = String(rawRows[idx][0] || '').trim().replace('.0', '');
    if (/^\d+$/.test(firstC) && parseInt(firstC, 10) === 1) {
      dataStartIdx = idx;
      break;
    }
    for (const colS of [1, 2, 3]) {
      const sVal = String(rawRows[idx][colS] || '').trim();
      if (['1', '1/1', '1.0'].includes(sVal)) {
        dataStartIdx = idx;
        break;
      }
    }
    if (dataStartIdx !== -1) break;
  }
  if (dataStartIdx === -1) dataStartIdx = Math.min(searchStart + 1, rawRows.length);

  // 4. Landmark Column Anchoring across all rows before dataStartIdx
  let colVillage = -1;
  let colSurvey = -1;
  let colTenure = -1;
  let colOwner = -1;
  let colRights = -1;
  const warnings = [];

  if (numHeaderRowIdx === -1) {
    warnings.push('१ ते ४६ तपासणी क्रमांकांची हेडर ओळ (Header Row) सापडली नाही.');
  } else if (pointColMap.size < 10) {
    warnings.push(`तपासणी क्रमांकांचे फक्त ${pointColMap.size} स्तंभ सापडले (अपेक्षित ४५/४६).`);
  }

  // Filter out merged title banners (e.g. rows containing top-level instructions / banner headers)
  const headerRows = rawRows.slice(0, dataStartIdx).filter(row => {
    const rowText = row.map(cell => String(cell || '').trim()).join(' ');
    return !(rowText.includes('तपासणी सुची') || rowText.includes('ते आजपर्यतच्या') || rowText.includes('माहिती भरावी') || rowText.includes('महसूल अधिकार'));
  });

  const maxHeaderCols = Math.min(
    20,
    headerRows.reduce((max, row) => Math.max(max, row.length), 0)
  );

  for (let c = 0; c < maxHeaderCols; c++) {
    const h = headerRows.map(row => String(row[c] || '').trim()).join(' ');
    if (colVillage === -1 && (h.includes('गावाचे नाव') || h.includes('गाव'))) colVillage = c;
    if (
      colSurvey === -1 &&
      ['सर्व्हे क्रमांक', 'सर्व्हे क्र', 'स.नं', 'गट क्रमांक', 'गट क्र', 'गट नं', 'गट/सर्व्हे', 'survey', 'gat']
        .some(k => h.toLowerCase().includes(k))
    ) {
      colSurvey = c;
    }
    if (
      colTenure === -1 &&
      ['भोगवटदार वर्ग', 'भोगवटादार वर्ग', 'भोगवटदार', 'भोगवटादार', 'भूधारणा', 'भुधारणा', 'tenure']
        .some(k => h.toLowerCase().includes(k)) &&
      !['बंदोबस्त', 'एकत्रिकरण', '7/12', '७/१२', 'नाव', 'नांव'].some(k => h.includes(k))
    ) {
      colTenure = c;
    }
    if (
      colOwner === -1 &&
      ['भोगवटदाराचे नाव', 'भोगवटादाराचे नाव', 'खातेदाराचे नाव', 'खातेदार']
        .some(k => h.includes(k)) &&
      !['बंदोबस्त', 'एकत्रिकरण', '7/12', '७/१२', 'सध्यस्थितीतील'].some(k => h.includes(k))
    ) {
      colOwner = c;
    }
    if (
      colRights === -1 &&
      (h.includes('इतर अधिकार') || h.includes('इतर हक्क') || h.toLowerCase().includes('other rights')) &&
      !h.includes('अधिकार अभिलेख')
    ) {
      colRights = c;
    }
  }

  // Defensive defaults matching standard Prapatra format (Col B=1, Col C=2, Col F=5, Col G=6, Col H=7)
  if (colVillage === -1) colVillage = 1;
  if (colSurvey === -1) {
    colSurvey = 2;
    warnings.push('सर्व्हे/गट क्रमांक स्तंभ हेडर ओळखता आला नाही; डीफॉल्ट स्तंभ C वापरला.');
  }
  if (colTenure === -1) {
    // Infer end of area columns if area headers exist after colSurvey
    let lastAreaCol = colSurvey;
    for (let c = colSurvey + 1; c < Math.min(colSurvey + 5, maxHeaderCols); c++) {
      const h = headerRows.map(row => String(row[c] || '').trim()).join(' ').toLowerCase();
      if (['क्षेत्र', 'कृषक', 'अकृषक', 'पोटखराबा', 'हे.आर', 'चौ.मी', 'area'].some(k => h.includes(k))) {
        lastAreaCol = c;
      }
    }
    colTenure = lastAreaCol > colSurvey ? lastAreaCol + 1 : 5;
    warnings.push('भोगवटादार वर्ग स्तंभ हेडर ओळखता आला नाही; डीफॉल्ट स्तंभ वापरला.');
  }
  if (colOwner === -1) colOwner = Math.max(colTenure + 1, 6);
  if (colRights === -1) colRights = Math.max(colOwner + 1, 7);

  // 5. Dynamic Area Columns Identification (filtering out non-area spacer/hissa columns)
  const rawAreaSpan = [];
  for (let c = colSurvey + 1; c < colTenure; c++) {
    rawAreaSpan.push(c);
  }

  const areaColIndices = rawAreaSpan.filter((c) => {
    const h = headerRows.map(row => String(row[c] || '').trim()).join(' ').toLowerCase();
    if (['हिस्सा', 'hissa', 'कोड', 'code'].some(k => h.includes(k))) return false;
    return true;
  });

  // If there are labeled area columns and blank spacer columns in between, drop blank spacers
  const labeledAreaCols = areaColIndices.filter((c) => {
    const h = headerRows.map(row => String(row[c] || '').trim()).join(' ').toLowerCase();
    return ['क्षेत्र', 'कृषक', 'अकृषक', 'पोटखराबा', 'हे.आर', 'चौ.मी', 'आर', 'area'].some(k => h.includes(k));
  });
  const effectiveAreaCols = labeledAreaCols.length > 0 ? labeledAreaCols : areaColIndices;

  let colAgri = -1;
  let colNa = -1;
  let colPot = -1;
  let colSingleArea = -1;

  for (let subR = 0; subR < Math.min(dataStartIdx, rawRows.length); subR++) {
    if (!rawRows[subR]) continue;
    const subRowVals = rawRows[subR].map(x => String(x || '').trim());
    for (const cIdx of effectiveAreaCols) {
      if (cIdx < subRowVals.length) {
        const cellText = subRowVals[cIdx];
        if (cellText.includes('अकृषक')) {
          colNa = cIdx;
        } else if (cellText.includes('कृषक')) {
          colAgri = cIdx;
        } else if (cellText.includes('पोटखराबा')) {
          colPot = cIdx;
        }
      }
    }
  }

  if (effectiveAreaCols.length === 0) {
    warnings.push('सर्व्हे क्रमांक आणि भोगवटादार वर्ग यामध्ये क्षेत्र स्तंभ सापडला नाही.');
  } else if (effectiveAreaCols.length === 1) {
    colSingleArea = effectiveAreaCols[0];
  } else if (effectiveAreaCols.length === 2 && colAgri === -1 && colNa === -1) {
    colAgri = effectiveAreaCols[0];
    colNa = effectiveAreaCols[1];
  } else if (effectiveAreaCols.length >= 3 && colAgri === -1 && colNa === -1) {
    colAgri = effectiveAreaCols[0];
    colNa = effectiveAreaCols[1];
    colPot = effectiveAreaCols[2];
  } else if (colAgri !== -1 && colNa === -1 && effectiveAreaCols.length === 1) {
    colSingleArea = colAgri;
  }

  const hasDualArea = (colAgri !== -1 && colNa !== -1);

  // 5. Extract Sample Village
  let sampleVillage = null;
  for (let r = dataStartIdx; r < Math.min(dataStartIdx + 15, rawRows.length); r++) {
    const row = rawRows[r];
    if (row && row.length > colVillage) {
      const vCell = String(row[colVillage] || '').trim();
      if (vCell.length > 2 && !['-', '_', 'None', 'गावाचे नाव', '1', '2', 'नाही'].includes(vCell)) {
        sampleVillage = vCell;
        break;
      }
    }
  }

  const fname = originalFname || 'गाव';
  let vName = cleanVillageName(fname, sampleVillage);
  if (!vName || /^[0-9a-f]{16,}$/i.test(vName)) {
    const fallback = originalFname ? originalFname.replace(/\.[^/.]+$/, '').trim() : 'गाव';
    vName = cleanVillageName(fallback, null);
  }

  const vStats = getEmptyStats();
  const parcels = [];

  for (let rIdx = dataStartIdx; rIdx < rawRows.length; rIdx++) {
    const r = rawRows[rIdx];
    if (!r || !r.some(x => x !== null && x !== undefined && String(x).trim() !== '')) {
      continue;
    }

    const srVal = String(r[0] || '').trim();
    const isNumericSr = /^[0-9]+(\.0)?$/.test(srVal);

    // Stop on non-numeric footer signature rows
    const leadCells = r.slice(0, 4).map(x => String(x || '').trim()).join(' ');
    if (!isNumericSr && FOOTER_STOP_KEYWORDS.some(kw => leadCells.includes(kw))) {
      break;
    }

    const surveyRaw = r[colSurvey] !== undefined ? r[colSurvey] : null;
    const ownerRaw = r[colOwner] !== undefined ? r[colOwner] : null;
    const tenureRaw = r[colTenure] !== undefined ? r[colTenure] : null;
    const rightsRaw = r[colRights] !== undefined ? r[colRights] : null;

    let agriClean = 0.0;
    let naClean = 0.0;
    let totalAreaClean = 0.0;

    if (hasDualArea) {
      const agriRaw = r[colAgri] !== undefined ? r[colAgri] : null;
      const naRaw = r[colNa] !== undefined ? r[colNa] : null;
      agriClean = cleanArea(agriRaw);
      naClean = cleanArea(naRaw);
      totalAreaClean = Math.round((agriClean + (naClean / 10000.0)) * 10000) / 10000;
    } else {
      const cAreaIdx = colSingleArea !== -1 ? colSingleArea : (colSurvey + 1);
      const areaRaw = r[cAreaIdx] !== undefined ? r[cAreaIdx] : null;
      totalAreaClean = cleanArea(areaRaw);
      agriClean = totalAreaClean;
    }

    const surveyClean = cleanSurveyNo(surveyRaw);
    if (!surveyClean && !ownerRaw && totalAreaClean === 0.0) {
      continue;
    }

    const surveyFinal = surveyClean || `S-${parcels.length + 1}`;
    const ownerClean = String(ownerRaw || 'अज्ञात खातेदार').trim();
    const rightsClean = String(rightsRaw || 'नाही').trim();

    // Helper for audit points: 100% exact to Excel cell value
    const getRawPt = (ptNum) => {
      const cIdx = pointColMap.get(ptNum);
      if (cIdx === undefined || cIdx === null || cIdx < 0 || cIdx >= r.length) {
        return '';
      }
      const val = r[cIdx];
      if (val === null || val === undefined) return '';
      if (typeof val === 'number') return String(val);
      const s = String(val).trim();
      return (s === 'None' || s === 'null') ? '' : s;
    };

    const auditPoints = {
      srNo: isNumericSr ? parseInt(srVal, 10) : (parcels.length + 1)
    };
    for (let pt = 1; pt <= 46; pt++) {
      auditPoints[`point_${pt}`] = getRawPt(pt);
    }

    const bNo = auditPoints['point_1'] || null;
    const bOwner = auditPoints['point_2'] || '';
    const bTenure = auditPoints['point_3'] || '';

    const ekNo = auditPoints['point_4'] || null;
    const ekOwner = auditPoints['point_5'] || '';
    const ekTenure = auditPoints['point_6'] || '';

    const resNo = auditPoints['point_7'] || null;
    const resOwner = auditPoints['point_8'] || '';
    const resTenure = auditPoints['point_9'] || '';

    const col17Sarkar = auditPoints['point_10'] || '';
    const col18IllegalDel = auditPoints['point_18'] || '';
    const col19Pokalist = auditPoints['point_19'] || '';
    const col21PrivateAllot = auditPoints['point_22'] || '';
    const col22Encroach = auditPoints['point_15'] || '';
    const col23Mojani = auditPoints['point_16'] || '';
    const col35Class2To1 = auditPoints['point_36'] || '';
    const col36Shartbhang = auditPoints['point_37'] || '';
    const col37Tribal1 = auditPoints['point_38'] || '';
    const col38Tribal2 = auditPoints['point_39'] || '';
    const colTribalOwner = auditPoints['point_27'] || '';

    const isGovt = ['शासकीय', 'सरकार', 'महाराष्ट्र शासन', 'गायरान', 'पडीत', 'गावठान'].some(k => col17Sarkar.includes(k) || ownerClean.includes(k));
    const isIllegalDel = ['होय', 'आहे', 'तफावत', 'कमी'].some(k => col18IllegalDel.includes(k));
    const isPokalist = ['होय', 'आहे', 'नोंद', 'बु.ग.दे'].some(k => col19Pokalist.includes(k));
    const isEncroach = ['होय', 'आहे', 'अतिक्रमण'].some(k => col22Encroach.includes(k) || rightsClean.includes('अतिक्रमण'));
    const isMojani = ['होय', 'आहे', 'झाली'].some(k => col23Mojani.includes(k));
    const isShartbhang = ['होय', 'आहे', 'उल्लंघन', 'शर्तभंग'].some(k => col36Shartbhang.includes(k) || rightsClean.includes('शर्तभंग'));
    const isTribal = ['होय', 'आहे'].some(k => col37Tribal1.includes(k) || col38Tribal2.includes(k) || colTribalOwner.includes(k)) ||
                     ['आदिवासी', 'आदीवासी', 'कलम ३६', 'कलम 36', '36A', '३६अ'].some(k => rightsClean.includes(k) || ownerClean.includes(k));
    const isCorpAllot = false;
    const isPrivateAllot = ['होय', 'आहे'].some(k => col21PrivateAllot.includes(k));
    const isClass2To1 = ['होय', 'आहे', 'रूपांतर', 'रुपांतरीत'].some(k => col35Class2To1.includes(k));

    const tenureEnum = normalizeTenure(tenureRaw, rightsClean, bTenure, ownerClean);

    // Update village statistics
    vStats.total712 += 1;
    if (bNo && bNo !== '-' && bNo !== 'नाही') vStats.inspected1950 += 1;
    if (isGovt) vStats.govt1950 += 1;
    if (isIllegalDel) vStats.illegalDel += 1;
    if (isPokalist) vStats.pokalist += 1;
    if (isPrivateAllot) vStats.privateAllot += 1;
    if (isPrivateAllot && isShartbhang) vStats.privateShartbhang += 1;
    if (isGovt) {
      vStats.totalGovt += 1;
      if (isShartbhang) vStats.govtShartbhang += 1;
      if (isEncroach) vStats.govtEncroach += 1;
      if (isMojani) vStats.govtMojani += 1;
    }

    if (tenureEnum === 'BHOGVATDAR_CLASS_1') {
      vStats.class1Count += 1;
      vStats.class1AreaHa = Math.round((vStats.class1AreaHa + totalAreaClean) * 10000) / 10000;
    } else if (tenureEnum === 'BHOGVATDAR_CLASS_2') {
      vStats.class2Count += 1;
      vStats.class2AreaHa = Math.round((vStats.class2AreaHa + totalAreaClean) * 10000) / 10000;
    } else if (tenureEnum === 'SARKAR_SHASAN') {
      vStats.govtAreaHa = Math.round((vStats.govtAreaHa + totalAreaClean) * 10000) / 10000;
    }

    if (isShartbhang) {
      vStats.shartbhangAreaHa = Math.round((vStats.shartbhangAreaHa + totalAreaClean) * 10000) / 10000;
    }
    if (isIllegalDel) {
      vStats.illegalDelAreaHa = Math.round((vStats.illegalDelAreaHa + totalAreaClean) * 10000) / 10000;
    }

    const talukaCode = (talukaOverride || 'CHA').slice(0, 3).toUpperCase();
    const upi = `MH-CHA-${talukaCode}-UPL-${String(parcels.length + 1).padStart(4, '0')}-01`;
    const excelSrNo = isNumericSr ? parseInt(srVal, 10) : (parcels.length + 1);

    parcels.push({
      upi,
      excelSrNo,
      srNo: excelSrNo,
      gatNumber: surveyFinal,
      oldSurveyNo: bNo || null,
      agriAreaHa: agriClean,
      naAreaSqM: naClean,
      totalAreaHa: totalAreaClean,
      tenureClass: tenureEnum,
      tenureCategory: tenureRaw ? String(tenureRaw).trim() : (tenureEnum === 'BHOGVATDAR_CLASS_2' ? 'भो.व-2' : 'भो.व-1'),
      ownerName: ownerClean,
      otherRights: rightsClean,
      subTypeCategory: null,
      auditPoints,
      backward: {
        settlement1950: { no: bNo, owner: bOwner, tenure: bTenure },
        ekatrikaran1972: { no: ekNo, owner: ekOwner, tenure: ekTenure },
        resurvey1995: { no: resNo, owner: resOwner, tenure: resTenure }
      },
      flags: {
        isGovt,
        isIllegalDeletion: isIllegalDel,
        isPokalist,
        isEncroached: isEncroach,
        isMojaniDone: isMojani,
        isShartbhang,
        isTribal,
        isCorpAllot,
        isPrivateAllot,
        isClass2ToClass1: isClass2To1
      }
    });
  }

  const uniqueGats = Array.from(new Set(parcels.map(p => p.gatNumber).filter(Boolean)));

  return {
    success: true,
    villageName: vName,
    taluka: talukaOverride,
    sheetCount: allSheetNames.length,
    sheetNames: allSheetNames,
    detectedLayout: hasDualArea ? 'dual_area' : (effectiveAreaCols.length > 2 ? 'multi_area' : 'single_area'),
    areaColumnsCount: effectiveAreaCols.length,
    warnings,
    stats: vStats,
    parcels,
    uniqueGatNumbers: uniqueGats
  };
}

function getEmptyStats() {
  return {
    total712: 0,
    inspected1950: 0,
    govt1950: 0,
    illegalDel: 0,
    pokalist: 0,
    corpAllot: 0,
    corpShartbhang: 0,
    privateAllot: 0,
    privateShartbhang: 0,
    totalGovt: 0,
    govtAllotted: 0,
    govtShartbhang: 0,
    govtEncroach: 0,
    govtMojani: 0,
    class1Count: 0,
    class1AreaHa: 0.0,
    class2Count: 0,
    class2AreaHa: 0.0,
    govtAreaHa: 0.0,
    shartbhangAreaHa: 0.0,
    illegalDelAreaHa: 0.0
  };
}

export default {
  parsePrapatraBuffer,
  cleanArea,
  cleanSurveyNo,
  normalizeTenure,
  cleanVillageName
};
