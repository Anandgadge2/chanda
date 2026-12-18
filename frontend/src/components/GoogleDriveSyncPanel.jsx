'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import {
  HardDrive,
  RefreshCw,
  DownloadCloud,
  UploadCloud,
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  FolderTree,
  ShieldCheck,
  Clock,
  Sparkles,
  ArrowRightLeft,
  Columns,
  Table,
  Square,
  CheckSquare
} from 'lucide-react';
import { api } from '../lib/api';
import { useTranslation } from './LanguageContext';
import { useAuth } from './AuthContext';
import MultiSelectDropdown from './MultiSelectDropdown';

const BULK_PULL_CONCURRENCY = 2;

/**
 * Translates raw backend/Prisma/network errors into simple, user-friendly text.
 */
function formatSyncError(rawMsg, isMarathi) {
  const msg = String(rawMsg || '');
  const lower = msg.toLowerCase();

  if (lower.includes('enotfound') || lower.includes('econnrefused') || lower.includes('etimedout') || lower.includes('network')) {
    return isMarathi
      ? 'डेटाबेस सर्व्हरशी जोडणी होऊ शकली नाही (नेटवर्क किंवा DNS त्रुटी). कृपया पुन्हा प्रयत्न करा.'
      : 'Could not reach database server (network/DNS issue). Please retry.';
  }
  if (lower.includes('connection terminated') || lower.includes('kind: closed') || lower.includes('socket')) {
    return isMarathi
      ? 'सिंक दरम्यान डेटाबेस कनेक्शन तुटले. कृपया ही फाईल पुन्हा सिंक करा.'
      : 'Database connection dropped mid-sync. Please retry this file.';
  }
  if (lower.includes('too long for the column')) {
    return isMarathi
      ? 'या एक्सेल शीटमधील काही मजकूर (उदा. खातेदाराचे नाव) खूप मोठा आहे.'
      : 'Some text in this Excel sheet (e.g. owner name) exceeds database length limit.';
  }
  if (lower.includes('unique constraint') || lower.includes('duplicate')) {
    return isMarathi
      ? 'शीटमध्ये डुप्लिकेट गट क्रमांक आढळले.'
      : 'Duplicate parcel/record entries found in this sheet.';
  }
  if (lower.includes('.xls') || lower.includes('central directory') || lower.includes('zip') || lower.includes('archive')) {
    return isMarathi
      ? 'ही फाईल वैध .xlsx फॉरमॅटमध्ये नाही (जुनी .xls किंवा खराब फाईल). कृपया .xlsx मध्ये सेव्ह करा.'
      : 'File is not a valid .xlsx Excel archive (legacy .xls or corrupted file).';
  }
  if (lower.includes('22p05') || lower.includes('unicode escape') || lower.includes('u0000')) {
    return isMarathi
      ? 'या एक्सेल शीटमध्ये अवैध विशेष अक्षरे (null characters) आढळली.'
      : 'Excel sheet contains invalid null characters that could not be saved.';
  }
  if (lower.includes('format') || lower.includes('parse') || lower.includes('header') || lower.includes('worksheet')) {
    return isMarathi
      ? 'एक्सेल शीटचे स्वरूप किंवा कॉलम हेडर्स योग्य नाहीत.'
      : 'Excel sheet format or column headers could not be parsed.';
  }

  // Strip raw Prisma invocation boilerplate if present
  const cleaned = msg
    .replace(/Invalid\s+`?prisma\.[^`]+`?\s+invocation:\s*/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned.length > 140 ? `${cleaned.slice(0, 140)}...` : (cleaned || (isMarathi ? 'सिंक अयशस्वी झाले.' : 'Sync failed.'));
}

export default function GoogleDriveSyncPanel() {
  const { isMarathi } = useTranslation();
  const { hasPermission } = useAuth();
  const canViewDrive = hasPermission('drive.view');
  const canPullDrive = hasPermission('drive.pull');
  const canPushDrive = hasPermission('drive.push');
  const canEditDriveSheet = hasPermission('drive.edit_sheet');

  // Status & Scan state
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [driveStatus, setDriveStatus] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [driveData, setDriveData] = useState(null);

  // Multi-selection state
  const [selectedTalukas, setSelectedTalukas] = useState([]);
  const [selectedCircles, setSelectedCircles] = useState([]);
  const [selectedFileIds, setSelectedFileIds] = useState([]);

  // Operations state
  const [activeSubTab, setActiveSubTab] = useState(
    canPullDrive ? 'pull' : canPushDrive ? 'push' : canEditDriveSheet ? 'add-column' : 'pull'
  );
  const [actionLoading, setActionLoading] = useState(false);
  const [actionResult, setActionResult] = useState(null);
  const [actionError, setActionError] = useState(null);

  // Bulk Pull Queue state
  const [bulkPullState, setBulkPullState] = useState({
    active: false,
    cancelled: false,
    total: 0,
    completed: 0,
    succeeded: 0,
    failed: 0,
    currentLabel: '',
    errors: []
  });
  const cancelPullRef = useRef(false);

  // GSAP refs
  const scanIconRef = useRef(null);
  const syncPulseRef = useRef(null);
  const progressBarRef = useRef(null);
  const workspaceRef = useRef(null);

  // Form states
  const [newColumnName, setNewColumnName] = useState('');
  const [newColumnDefault, setNewColumnDefault] = useState('');
  const [newRowData, setNewRowData] = useState({
    gatNumber: '',
    oldSurveyNo: '',
    totalAreaHa: '',
    tenureClass: 'BHOGVATDAR_CLASS_1',
    ownerName: '',
    remarks: ''
  });

  // Check Drive status on mount
  useEffect(() => {
    if (canViewDrive) {
      checkConnection();
    }
  }, [canViewDrive]);

  // GSAP animation for scanning state
  useEffect(() => {
    if (!scanning || !scanIconRef.current) return;
    const tween = gsap.to(scanIconRef.current, {
      scale: 1.08,
      duration: 0.65,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut'
    });
    return () => tween.kill();
  }, [scanning]);

  // GSAP animation for active sync pulse
  useEffect(() => {
    if (!(bulkPullState.active || actionLoading) || !syncPulseRef.current) return;
    const tween = gsap.to(syncPulseRef.current, {
      y: -3,
      scale: 1.08,
      duration: 0.55,
      repeat: -1,
      yoyo: true,
      ease: 'power1.inOut'
    });
    return () => tween.kill();
  }, [bulkPullState.active, actionLoading]);

  // GSAP smooth progress bar width
  useEffect(() => {
    if (!progressBarRef.current) return;
    const pct =
      bulkPullState.total > 0
        ? Math.round((bulkPullState.completed / bulkPullState.total) * 100)
        : 0;
    gsap.to(progressBarRef.current, {
      width: `${pct}%`,
      duration: 0.35,
      ease: 'power2.out'
    });
  }, [bulkPullState.completed, bulkPullState.total]);

  // GSAP subtle entrance when driveData loads
  useEffect(() => {
    if (driveData && workspaceRef.current) {
      gsap.fromTo(
        workspaceRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }
      );
    }
  }, [driveData]);

  const checkConnection = async () => {
    setLoadingStatus(true);
    setActionError(null);
    try {
      const res = await api.getDriveStatus();
      if (res.success) {
        setDriveStatus(res.data);
      }
    } catch (err) {
      setActionError(err.message || 'गुगल ड्राइव्ह जोडणी तपासण्यात अयशस्वी.');
    } finally {
      setLoadingStatus(false);
    }
  };

  // Helper to collect files for given talukas & circles
  const getFilesForScope = (data, talukaNames, circleNames) => {
    if (!data?.talukas) return [];
    const talukaSet = new Set(talukaNames);
    const circleSet = new Set(circleNames);
    const files = [];

    data.talukas.forEach((t) => {
      if (talukaSet.size > 0 && !talukaSet.has(t.name)) return;
      if (circleSet.size === 0) {
        (t.files || []).forEach((f) => files.push(f));
        (t.circles || []).forEach((c) => {
          (c.files || []).forEach((f) => files.push(f));
        });
      } else {
        (t.circles || []).forEach((c) => {
          if (circleSet.has(`${t.name}::${c.name}`) || circleSet.has(c.name)) {
            (c.files || []).forEach((f) => files.push(f));
          }
        });
      }
    });

    // Deduplicate by fileId
    const seen = new Set();
    return files.filter((f) => {
      if (seen.has(f.fileId)) return false;
      seen.add(f.fileId);
      return true;
    });
  };

  const handleScanDrive = async () => {
    setScanning(true);
    setActionError(null);
    setActionResult(null);
    try {
      const res = await api.scanDriveHierarchy();
      if (res.success && res.data) {
        setDriveData(res.data);
        if (res.data.talukas && res.data.talukas.length > 0) {
          const firstTaluka = res.data.talukas[0];
          const initTalukas = [firstTaluka.name];
          setSelectedTalukas(initTalukas);
          setSelectedCircles([]);
          const scopeFiles = getFilesForScope(res.data, initTalukas, []);
          setSelectedFileIds(scopeFiles.length > 0 ? [scopeFiles[0].fileId] : []);
        } else {
          setSelectedTalukas([]);
          setSelectedCircles([]);
          setSelectedFileIds([]);
        }
      }
    } catch (err) {
      setActionError(err.message || 'गुगल ड्राइव्ह स्कॅन अयशस्वी झाले.');
    } finally {
      setScanning(false);
    }
  };

  // Taluka options
  const talukaOptions = useMemo(() => {
    if (!driveData?.talukas) return [];
    return driveData.talukas.map((t) => {
      const count =
        (t.files?.length || 0) +
        (t.circles || []).reduce((acc, c) => acc + (c.files?.length || 0), 0);
      return {
        value: t.name,
        label: t.name,
        sublabel: `${count} ${isMarathi ? 'फाईल्स' : 'files'}`
      };
    });
  }, [driveData, isMarathi]);

  // Circle options across selected talukas
  const circleOptions = useMemo(() => {
    if (!driveData?.talukas || selectedTalukas.length === 0) return [];
    const talukaSet = new Set(selectedTalukas);
    const opts = [];
    driveData.talukas.forEach((t) => {
      if (!talukaSet.has(t.name)) return;
      (t.circles || []).forEach((c) => {
        opts.push({
          value: `${t.name}::${c.name}`,
          label: selectedTalukas.length > 1 ? `${c.name} (${t.name})` : c.name,
          sublabel: `${c.files?.length || 0} ${isMarathi ? 'गावे' : 'villages'}`
        });
      });
    });
    return opts;
  }, [driveData, selectedTalukas, isMarathi]);

  // Available files in current Taluka + Circle scope
  const availableFiles = useMemo(() => {
    if (!driveData || selectedTalukas.length === 0) return [];
    return getFilesForScope(driveData, selectedTalukas, selectedCircles);
  }, [driveData, selectedTalukas, selectedCircles]);

  const fileOptions = useMemo(() => {
    return availableFiles.map((f) => ({
      value: f.fileId,
      label: f.fileName,
      sublabel: `${f.taluka}${f.circle ? ` • ${f.circle}` : ''}${
        f.size ? ` • ${(f.size / 1024).toFixed(0)} KB` : ''
      }`
    }));
  }, [availableFiles]);

  const selectedFiles = useMemo(() => {
    const idSet = new Set(selectedFileIds);
    return availableFiles.filter((f) => idSet.has(f.fileId));
  }, [availableFiles, selectedFileIds]);

  const primaryFile = selectedFiles[0] || null;

  const handleTalukasChange = (nextTalukas) => {
    setSelectedTalukas(nextTalukas);
    setSelectedCircles([]);
    setActionResult(null);
    setActionError(null);

    if (!driveData || nextTalukas.length === 0) {
      setSelectedFileIds([]);
      return;
    }

    const nextScopeFiles = getFilesForScope(driveData, nextTalukas, []);
    // If all talukas are selected, auto-select all files for convenience; otherwise keep valid or pick first
    if (nextTalukas.length === driveData.talukas.length) {
      setSelectedFileIds(nextScopeFiles.map((f) => f.fileId));
    } else {
      const nextScopeSet = new Set(nextScopeFiles.map((f) => f.fileId));
      const preserved = selectedFileIds.filter((id) => nextScopeSet.has(id));
      setSelectedFileIds(
        preserved.length > 0
          ? preserved
          : nextScopeFiles.length > 0
          ? [nextScopeFiles[0].fileId]
          : []
      );
    }
  };

  const handleCirclesChange = (nextCircles) => {
    setSelectedCircles(nextCircles);
    setActionResult(null);
    setActionError(null);
    const nextScopeFiles = getFilesForScope(driveData, selectedTalukas, nextCircles);
    const nextScopeSet = new Set(nextScopeFiles.map((f) => f.fileId));
    const preserved = selectedFileIds.filter((id) => nextScopeSet.has(id));
    setSelectedFileIds(
      preserved.length > 0
        ? preserved
        : nextScopeFiles.length > 0
        ? [nextScopeFiles[0].fileId]
        : []
    );
  };

  const handleSelectAllScopeFiles = () => {
    setSelectedFileIds(availableFiles.map((f) => f.fileId));
    setActionResult(null);
  };

  // 1. On-Demand Pull (Single or Bulk Queued)
  const handlePullFromDrive = async () => {
    if (selectedFiles.length === 0) return;

    // Single file: direct pull with detailed diff stats
    if (selectedFiles.length === 1) {
      const target = selectedFiles[0];
      setActionLoading(true);
      setActionError(null);
      setActionResult(null);
      try {
        const res = await api.pullVillageFromDrive({
          fileId: target.fileId,
          mimeType: target.mimeType,
          taluka: target.taluka,
          villageName: target.villageName,
          circle: target.circle || ''
        });
        setActionResult({
          type: 'pull',
          message: res.message,
          details: res.data
        });
      } catch (err) {
        setActionError(formatSyncError(err.message, isMarathi));
      } finally {
        setActionLoading(false);
      }
      return;
    }

    // Multiple files: controlled concurrency queue with live progress
    const queue = [...selectedFiles];
    const total = queue.length;
    cancelPullRef.current = false;
    setActionError(null);
    setActionResult(null);
    setBulkPullState({
      active: true,
      cancelled: false,
      total,
      completed: 0,
      succeeded: 0,
      failed: 0,
      currentLabel: queue[0]?.fileName || '',
      errors: []
    });

    let completed = 0;
    let succeeded = 0;
    let failed = 0;
    const errors = [];
    let cursor = 0;

    const worker = async () => {
      while (cursor < queue.length && !cancelPullRef.current) {
        const idx = cursor++;
        const file = queue[idx];
        if (!file) break;

        setBulkPullState((prev) => ({
          ...prev,
          currentLabel: `${file.villageName} (${file.taluka})`
        }));

        try {
          await api.pullVillageFromDrive({
            fileId: file.fileId,
            mimeType: file.mimeType,
            taluka: file.taluka,
            villageName: file.villageName,
            circle: file.circle || ''
          });
          succeeded++;
        } catch (err) {
          // Retry once on transient connection/DNS drop
          const errMsg = String(err?.message || '');
          const isTransient = /enotfound|connection terminated|etimedout|econnreset|closed/i.test(errMsg);
          let finalErr = err;
          let retriedOk = false;

          if (isTransient && !cancelPullRef.current) {
            try {
              await new Promise((r) => setTimeout(r, 800));
              await api.pullVillageFromDrive({
                fileId: file.fileId,
                mimeType: file.mimeType,
                taluka: file.taluka,
                villageName: file.villageName,
                circle: file.circle || ''
              });
              succeeded++;
              retriedOk = true;
            } catch (retryErr) {
              finalErr = retryErr;
            }
          }

          if (!retriedOk) {
            failed++;
            errors.push({
              fileName: file.fileName,
              taluka: file.taluka,
              error: formatSyncError(finalErr?.message, isMarathi)
            });
          }
        } finally {
          completed++;
          setBulkPullState({
            active: true,
            cancelled: cancelPullRef.current,
            total,
            completed,
            succeeded,
            failed,
            currentLabel: `${file.villageName} (${file.taluka})`,
            errors: [...errors]
          });
        }
      }
    };

    const workers = Array.from(
      { length: Math.min(BULK_PULL_CONCURRENCY, total) },
      () => worker()
    );
    await Promise.all(workers);

    const wasCancelled = cancelPullRef.current;
    setBulkPullState((prev) => ({
      ...prev,
      active: false,
      cancelled: wasCancelled
    }));

    setActionResult({
      type: 'bulk-pull',
      message: wasCancelled
        ? isMarathi
          ? `सिंक थांबवले: ${succeeded} यशस्वी, ${failed} अयशस्वी (${completed}/${total}).`
          : `Sync stopped: ${succeeded} succeeded, ${failed} failed (${completed}/${total}).`
        : isMarathi
        ? `बल्क सिंक पूर्ण: ${succeeded}/${total} गावे यशस्वीरीत्या पोर्टलमध्ये सिंक झाली.`
        : `Bulk sync complete: ${succeeded}/${total} files synced to portal.`,
      bulkSummary: { total, completed, succeeded, failed, errors }
    });
  };

  const handleStopBulkPull = () => {
    cancelPullRef.current = true;
  };

  // 2. On-Demand Push (single primaryFile)
  const handlePushToDrive = async () => {
    if (!primaryFile) return;
    setActionLoading(true);
    setActionError(null);
    setActionResult(null);
    try {
      const res = await api.pushVillageToDrive({
        fileId: primaryFile.fileId,
        mimeType: primaryFile.mimeType,
        taluka: primaryFile.taluka,
        villageName: primaryFile.villageName
      });
      setActionResult({
        type: 'push',
        message: res.message,
        details: res.data
      });
    } catch (err) {
      setActionError(err.message || 'ड्राईव्हवर बदल पाठवणे अयशस्वी.');
    } finally {
      setActionLoading(false);
    }
  };

  // 3. Add Custom Column (single primaryFile)
  const handleAddColumn = async (e) => {
    e.preventDefault();
    if (!primaryFile || !newColumnName.trim()) return;
    setActionLoading(true);
    setActionError(null);
    setActionResult(null);
    try {
      const res = await api.addDriveColumn({
        fileId: primaryFile.fileId,
        mimeType: primaryFile.mimeType,
        columnName: newColumnName.trim(),
        defaultValue: newColumnDefault.trim()
      });
      setActionResult({
        type: 'add-column',
        message: res.message,
        details: res.data
      });
      setNewColumnName('');
      setNewColumnDefault('');
    } catch (err) {
      setActionError(err.message || 'कॉलम जोडणे अयशस्वी.');
    } finally {
      setActionLoading(false);
    }
  };

  // 4. Add Custom Row (single primaryFile)
  const handleAddRow = async (e) => {
    e.preventDefault();
    if (!primaryFile || !newRowData.gatNumber.trim()) return;
    setActionLoading(true);
    setActionError(null);
    setActionResult(null);
    try {
      const res = await api.addDriveRow({
        fileId: primaryFile.fileId,
        mimeType: primaryFile.mimeType,
        taluka: primaryFile.taluka,
        villageName: primaryFile.villageName,
        rowData: newRowData
      });
      setActionResult({
        type: 'add-row',
        message: res.message,
        details: res.data
      });
      setNewRowData({
        gatNumber: '',
        oldSurveyNo: '',
        totalAreaHa: '',
        tenureClass: 'BHOGVATDAR_CLASS_1',
        ownerName: '',
        remarks: ''
      });
    } catch (err) {
      setActionError(err.message || 'नवीन रो जोडणे अयशस्वी.');
    } finally {
      setActionLoading(false);
    }
  };

  const isBusy = actionLoading || bulkPullState.active;

  return (
    <div className="space-y-4">
      {/* 1. Compact Light Header Banner (matches portal palette) */}
      <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3.5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <span className="p-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100 shrink-0">
              <HardDrive className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight">
                {isMarathi ? 'गुगल ड्राइव्ह थेट ऑन-डिमांड सिंक' : 'Google Drive Direct On-Demand Sync'}
              </h2>
              <p className="text-xs text-slate-500">
                {isMarathi
                  ? 'जिल्हा तालुका व मंडळ निहाय एक्सेल शीट्सशी थेट ऑन-डिमांड सिंक.'
                  : '100% on-demand sync with District Taluka & Circle Excel sheets — no background schedules.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
              <Clock className="w-3 h-3" />
              {isMarathi ? 'ऑन-डिमांड (No Auto)' : 'On-Demand Only'}
            </span>

            {driveStatus?.connected ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <ShieldCheck className="w-3.5 h-3.5" />
                {isMarathi ? 'ड्राईव्ह जोडलेले' : 'Drive Connected'}
              </span>
            ) : (
              <button
                onClick={checkConnection}
                disabled={loadingStatus}
                className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${loadingStatus ? 'animate-spin' : ''}`} />
                {loadingStatus
                  ? isMarathi ? 'तपासत आहे...' : 'Checking...'
                  : isMarathi ? 'जोडणी तपासा' : 'Check Connection'}
              </button>
            )}
          </div>
        </div>

        {/* Compact Meta Strip */}
        <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-600">{isMarathi ? 'रूट फोल्डर ID:' : 'Root Folder:'}</span>
            <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700 font-mono">
              13SWYMwF9JOocnV_uKlfoqg7q6oNHRnMu
            </code>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-600">{isMarathi ? 'सर्व्हिस खाते:' : 'Service Account:'}</span>
            <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700 font-mono truncate max-w-[260px] sm:max-w-none">
              chandrapur-land-records@chandrapur-land-records.iam.gserviceaccount.com
            </code>
          </div>
        </div>
      </div>

      {/* 2. Compact Folder Scanner Trigger */}
      {!driveData && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3.5 text-center sm:text-left">
            <div
              ref={scanIconRef}
              className="w-11 h-11 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl flex items-center justify-center shrink-0 mx-auto sm:mx-0"
            >
              <FolderTree className={`w-5 h-5 ${scanning ? 'animate-pulse' : ''}`} />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                {isMarathi ? 'गुगल ड्राइव्ह मधील तालुक्यांची व गावांची यादी तपासा' : 'Scan Drive for Talukas & Village Sheets'}
              </h3>
              <p className="text-xs text-slate-500">
                {isMarathi
                  ? 'सर्व १५ तालुके, मंडळे आणि गावांच्या एक्सेल फाइल्सची ताजी यादी आणा.'
                  : 'Fetch the real-time list of all 15 Talukas, Circles, and Village Excel files.'}
              </p>
            </div>
          </div>

          <button
            onClick={handleScanDrive}
            disabled={scanning}
            className="px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-emerald-700 hover:bg-emerald-800 text-white shadow-sm inline-flex items-center gap-2 transition-all cursor-pointer shrink-0 disabled:opacity-70"
          >
            <RefreshCw className={`w-4 h-4 ${scanning ? 'animate-spin' : ''}`} />
            {scanning
              ? isMarathi ? 'ड्राईव्ह स्कॅन होत आहे...' : 'Scanning Drive...'
              : isMarathi ? 'आता ड्राइव्ह स्कॅन करा' : 'Scan Drive Now'}
          </button>
        </div>
      )}

      {/* 3. Hierarchy Multi-Selector & Action Workspace */}
      {driveData && (
        <div ref={workspaceRef} className={`space-y-4 ${selectedFiles.length === 0 ? 'pb-72' : 'pb-10'}`}>
          {/* Selector Toolbar */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-800">
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                <span>{isMarathi ? 'तालुका व गाव एक्सेल फाईल निवडा' : 'Select Talukas & Village Excel Sheets'}</span>
                <span className="text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-semibold">
                  {driveData.totalTalukas} {isMarathi ? 'तालुके' : 'Talukas'} • {driveData.totalFiles} {isMarathi ? 'फाईल्स' : 'Files'}
                </span>
              </div>
              <div className="flex items-center gap-3">
                {availableFiles.length > 1 && selectedFileIds.length < availableFiles.length && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={handleSelectAllScopeFiles}
                    className="text-[11px] font-bold text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-200 transition-colors cursor-pointer"
                  >
                    {isMarathi
                      ? `सर्व ${availableFiles.length} फाईल्स निवडा`
                      : `Select all ${availableFiles.length} files`}
                  </button>
                )}
                <button
                  onClick={handleScanDrive}
                  disabled={scanning || isBusy}
                  className="text-xs font-semibold text-slate-600 hover:text-emerald-700 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${scanning ? 'animate-spin' : ''}`} />
                  {isMarathi ? 'पुन्हा स्कॅन करा' : 'Re-scan'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Single-Select Taluka (prevents timeout across all 1433 files at once) */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  {isMarathi ? 'तालुका निवडा' : 'Select Taluka'}
                </label>
                <select
                  value={selectedTalukas[0] || ''}
                  disabled={isBusy}
                  onChange={(e) => handleTalukasChange(e.target.value ? [e.target.value] : [])}
                  className="w-full px-3 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-slate-200 bg-slate-50 hover:bg-white focus:bg-white focus:outline-none focus-visible:!outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 cursor-pointer disabled:opacity-50"
                >
                  {talukaOptions.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label} ({t.sublabel})
                    </option>
                  ))}
                </select>
              </div>

              {/* Multi-Select Circle (if present) */}
              {circleOptions.length > 0 && (
                <MultiSelectDropdown
                  label={isMarathi ? 'मंडळ निवडा (पर्यायी)' : 'Filter Circles (Optional)'}
                  options={circleOptions}
                  selectedValues={selectedCircles}
                  onChange={handleCirclesChange}
                  placeholder={isMarathi ? 'सर्व मंडळे / थेट फाईल्स' : 'All Circles / Direct Files'}
                  allLabel={isMarathi ? 'सर्व मंडळे निवडा' : 'Select All Circles'}
                  searchPlaceholder={isMarathi ? 'मंडळ शोधा...' : 'Search circle...'}
                  disabled={isBusy}
                />
              )}

              {/* Multi-Select Village / File */}
              <div className={circleOptions.length > 0 ? '' : 'sm:col-span-2'}>
                <MultiSelectDropdown
                  label={isMarathi ? 'गाव / फाईल निवडा (Multiple)' : 'Select Villages / Files'}
                  options={fileOptions}
                  selectedValues={selectedFileIds}
                  onChange={(ids) => {
                    setSelectedFileIds(ids);
                    setActionResult(null);
                  }}
                  placeholder={isMarathi ? 'गावे निवडा...' : 'Select villages / files...'}
                  allLabel={isMarathi ? 'सर्व गावे निवडा' : 'Select All Files'}
                  searchPlaceholder={isMarathi ? 'गाव किंवा तालुका शोधा...' : 'Search village or taluka...'}
                  disabled={isBusy || selectedTalukas.length === 0}
                />
              </div>
            </div>

            {/* Compact Selection Summary Bar */}
            {selectedFiles.length > 0 && (
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <CheckSquare className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  {selectedFiles.length === 1 ? (
                    <span className="truncate">
                      <strong className="text-slate-900">{primaryFile.villageName}</strong>{' '}
                      <span className="text-slate-500">
                        ({primaryFile.taluka}{primaryFile.circle ? ` • ${primaryFile.circle}` : ''})
                      </span>
                    </span>
                  ) : (
                    <span className="text-slate-800 font-semibold">
                      {isMarathi
                        ? `${selectedFiles.length} फाईल्स निवडल्या (${selectedTalukas.length} तालुके)`
                        : `${selectedFiles.length} files selected across ${selectedTalukas.length} taluka(s)`}
                    </span>
                  )}
                </div>
                {selectedFiles.length === 1 && primaryFile.modifiedTime && (
                  <span className="text-[11px] text-slate-500">
                    {isMarathi ? 'सुधारित:' : 'Modified:'}{' '}
                    {new Date(primaryFile.modifiedTime).toLocaleDateString()}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* 4. Action Tabs */}
          {selectedFiles.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
              {/* Tab Navigation */}
              <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-3">
                {canPullDrive && (
                  <button
                    onClick={() => { setActiveSubTab('pull'); setActionResult(null); }}
                    className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer transition-all ${
                      activeSubTab === 'pull'
                        ? 'bg-emerald-700 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <DownloadCloud className="w-4 h-4" />
                    <span>
                      {isMarathi ? '१. पोर्टलमध्ये सिंक करा (Pull)' : '1. Pull to Portal'}
                      {selectedFiles.length > 1 ? ` (${selectedFiles.length})` : ''}
                    </span>
                  </button>
                )}

                {canPushDrive && (
                  <button
                    onClick={() => { setActiveSubTab('push'); setActionResult(null); }}
                    className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer transition-all ${
                      activeSubTab === 'push'
                        ? 'bg-slate-800 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <UploadCloud className="w-4 h-4" />
                    <span>{isMarathi ? '२. ड्राइव्हमध्ये सेव्ह करा (Push)' : '2. Push to Drive'}</span>
                  </button>
                )}

                {canEditDriveSheet && (
                  <>
                    <button
                      onClick={() => { setActiveSubTab('add-column'); setActionResult(null); }}
                      className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer transition-all ${
                        activeSubTab === 'add-column'
                          ? 'bg-amber-600 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <Columns className="w-4 h-4" />
                      <span>{isMarathi ? '३. नवीन कॉलम (Add Column)' : '3. Add Column'}</span>
                    </button>

                    <button
                      onClick={() => { setActiveSubTab('add-row'); setActionResult(null); }}
                      className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer transition-all ${
                        activeSubTab === 'add-row'
                          ? 'bg-slate-700 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <Table className="w-4 h-4" />
                      <span>{isMarathi ? '४. नवीन रो (Add Row)' : '4. Add Row'}</span>
                    </button>
                  </>
                )}

                {!canPullDrive && !canPushDrive && !canEditDriveSheet && (
                  <div className="w-full p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900">
                    {isMarathi
                      ? 'आपल्याला फक्त गुगल ड्राइव्ह फोल्डर व फाईल्स पाहण्याचा अधिकार (drive.view) आहे.'
                      : 'You have read-only Drive inspection access (drive.view).'}
                  </div>
                )}
              </div>

              {/* Sub-tab 1: Pull from Drive (Single or Bulk) */}
              {activeSubTab === 'pull' && canPullDrive && (
                <div className="space-y-4">
                  <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-100 text-xs text-slate-700 space-y-1">
                    <p className="font-bold text-emerald-900 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-emerald-600" />
                      {isMarathi ? 'थेट ऑन-डिमांड इनजेशन व रिकॉन्सिलिएशन' : 'On-Demand Ingestion & Reconciliation'}
                    </p>
                    <p>
                      {selectedFiles.length === 1
                        ? isMarathi
                          ? `'${primaryFile.fileName}' फाईल डाऊनलोड करून पोर्टल डेटाबेसमध्ये सुरक्षितपणे अपडेट केली जाईल.`
                          : `Downloads '${primaryFile.fileName}' from Google Drive and updates the portal database idempotently without dropping foreign keys.`
                        : isMarathi
                        ? `निवडलेल्या सर्व ${selectedFiles.length} फाईल्स रांगेत (Queue) एक-एक करून सुरक्षितपणे सिंक केल्या जातील.`
                        : `Queues and syncs all ${selectedFiles.length} selected files in controlled batches (${BULK_PULL_CONCURRENCY} at a time) without dropping foreign keys.`}
                    </p>
                  </div>

                  {/* Active Sync Progress Card with GSAP Animation */}
                  {(bulkPullState.active || actionLoading) && (
                    <div className="p-4 rounded-xl bg-slate-50 border border-emerald-200 space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            ref={syncPulseRef}
                            className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm"
                          >
                            <DownloadCloud className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 truncate">
                              {bulkPullState.active
                                ? isMarathi
                                  ? `सिंक सुरू आहे (${bulkPullState.completed}/${bulkPullState.total}): ${bulkPullState.currentLabel}`
                                  : `Syncing (${bulkPullState.completed}/${bulkPullState.total}): ${bulkPullState.currentLabel}`
                                : isMarathi
                                ? `'${primaryFile?.villageName}' सिंक होत आहे...`
                                : `Syncing '${primaryFile?.villageName}'...`}
                            </p>
                            {bulkPullState.active && (
                              <p className="text-[11px] text-slate-500">
                                {isMarathi
                                  ? `यशस्वी: ${bulkPullState.succeeded} • त्रुटी: ${bulkPullState.failed}`
                                  : `Succeeded: ${bulkPullState.succeeded} • Failed: ${bulkPullState.failed}`}
                              </p>
                            )}
                          </div>
                        </div>

                        {bulkPullState.active && (
                          <button
                            type="button"
                            onClick={handleStopBulkPull}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 flex items-center gap-1.5 cursor-pointer shrink-0"
                          >
                            <Square className="w-3 h-3 fill-current" />
                            {isMarathi ? 'थांबवा' : 'Stop'}
                          </button>
                        )}
                      </div>

                      {bulkPullState.active && (
                        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            ref={progressBarRef}
                            className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full"
                            style={{ width: '0%' }}
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {!bulkPullState.active && (
                    <button
                      onClick={handlePullFromDrive}
                      disabled={isBusy}
                      className="px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-emerald-700 hover:bg-emerald-800 text-white shadow-sm flex items-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                    >
                      <DownloadCloud className="w-4 h-4" />
                      {selectedFiles.length === 1
                        ? isMarathi
                          ? `डेटा पोर्टलमध्ये आणा (${primaryFile.villageName})`
                          : `Pull Data for ${primaryFile.villageName}`
                        : isMarathi
                        ? `निवडलेल्या सर्व ${selectedFiles.length} फाईल्स सिंक करा`
                        : `Pull All Selected (${selectedFiles.length} files)`}
                    </button>
                  )}
                </div>
              )}

              {/* Sub-tab 2: Push to Drive */}
              {activeSubTab === 'push' && canPushDrive && primaryFile && (
                <div className="space-y-3">
                  {selectedFiles.length > 1 && (
                    <p className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
                      {isMarathi
                        ? `टीप: Push फक्त पहिल्या निवडलेल्या फाईलवर ('${primaryFile.fileName}') लागू होईल.`
                        : `Note: Push applies to the first selected file ('${primaryFile.fileName}').`}
                    </p>
                  )}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1">
                    <p className="font-bold text-slate-900 flex items-center gap-1.5">
                      <ArrowRightLeft className="w-4 h-4 text-emerald-700" />
                      {isMarathi ? 'पोर्टलवरील बदल ड्राइव्ह एक्सेल शीटमध्ये सेव्ह करा' : 'Write Portal Changes Back to Drive'}
                    </p>
                    <p>
                      {isMarathi
                        ? `पोर्टलवरील बदल थेट '${primaryFile.fileName}' फाईलमध्ये सेव्ह होतील.`
                        : `Updates existing rows or appends newly added portal parcels back to '${primaryFile.fileName}' on Google Drive.`}
                    </p>
                  </div>

                  <button
                    onClick={handlePushToDrive}
                    disabled={isBusy}
                    className="px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-slate-800 hover:bg-slate-900 text-white shadow-sm flex items-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                  >
                    <UploadCloud className={`w-4 h-4 ${actionLoading ? 'animate-bounce' : ''}`} />
                    {actionLoading
                      ? isMarathi ? 'ड्राईव्हवर सेव्ह होत आहे...' : 'Pushing to Drive...'
                      : isMarathi ? 'बदल गुगल ड्राइव्हमध्ये सेव्ह करा' : 'Save Changes to Drive File'}
                  </button>
                </div>
              )}

              {/* Sub-tab 3: Add Custom Column */}
              {activeSubTab === 'add-column' && canEditDriveSheet && primaryFile && (
                <form onSubmit={handleAddColumn} className="space-y-3">
                  {selectedFiles.length > 1 && (
                    <p className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
                      {isMarathi
                        ? `टीप: नवीन कॉलम फक्त '${primaryFile.fileName}' मध्ये जोडला जाईल.`
                        : `Note: Column will be added to '${primaryFile.fileName}'.`}
                    </p>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {isMarathi ? 'स्तंभाचे / कॉलमचे नाव' : 'Column Header Name'} *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder={isMarathi ? 'उदा. तपासणी शेरा' : 'e.g. Audit Status'}
                        value={newColumnName}
                        onChange={(e) => setNewColumnName(e.target.value)}
                        className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {isMarathi ? 'डीफॉल्ट व्हॅल्यू (पर्यायी)' : 'Default Value (Optional)'}
                      </label>
                      <input
                        type="text"
                        placeholder={isMarathi ? 'उदा. प्रलंबित' : 'e.g. Pending'}
                        value={newColumnDefault}
                        onChange={(e) => setNewColumnDefault(e.target.value)}
                        className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isBusy || !newColumnName.trim()}
                    className="px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-amber-600 hover:bg-amber-700 text-white shadow-sm flex items-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                  >
                    <Columns className="w-4 h-4" />
                    {actionLoading
                      ? isMarathi ? 'कॉलम जोडला जात आहे...' : 'Adding Column...'
                      : isMarathi ? 'ड्राईव्ह शीटमध्ये कॉलम जोडा' : 'Add Column to Drive Sheet'}
                  </button>
                </form>
              )}

              {/* Sub-tab 4: Add Custom Row */}
              {activeSubTab === 'add-row' && canEditDriveSheet && primaryFile && (
                <form onSubmit={handleAddRow} className="space-y-3">
                  {selectedFiles.length > 1 && (
                    <p className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
                      {isMarathi
                        ? `टीप: नवीन रो फक्त '${primaryFile.fileName}' मध्ये जोडला जाईल.`
                        : `Note: Row will be appended to '${primaryFile.fileName}'.`}
                    </p>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">{isMarathi ? 'गट क्रमांक' : 'Gat Number'} *</label>
                      <input
                        type="text"
                        required
                        placeholder="उदा. 45/1"
                        value={newRowData.gatNumber}
                        onChange={(e) => setNewRowData({ ...newRowData, gatNumber: e.target.value })}
                        className="w-full text-xs rounded-xl border border-slate-300 p-2.5"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">{isMarathi ? 'जुना सर्व्हे क्र.' : 'Old Survey No'}</label>
                      <input
                        type="text"
                        placeholder="उदा. 12"
                        value={newRowData.oldSurveyNo}
                        onChange={(e) => setNewRowData({ ...newRowData, oldSurveyNo: e.target.value })}
                        className="w-full text-xs rounded-xl border border-slate-300 p-2.5"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">{isMarathi ? 'एकूण क्षेत्र (हेक्टर)' : 'Area (Ha)'}</label>
                      <input
                        type="number"
                        step="0.0001"
                        placeholder="उदा. 1.25"
                        value={newRowData.totalAreaHa}
                        onChange={(e) => setNewRowData({ ...newRowData, totalAreaHa: e.target.value })}
                        className="w-full text-xs rounded-xl border border-slate-300 p-2.5"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">{isMarathi ? 'भोगवटादार वर्ग' : 'Tenure Class'}</label>
                      <select
                        value={newRowData.tenureClass}
                        onChange={(e) => setNewRowData({ ...newRowData, tenureClass: e.target.value })}
                        className="w-full text-xs rounded-xl border border-slate-300 p-2.5 bg-slate-50"
                      >
                        <option value="BHOGVATDAR_CLASS_1">भोगवटादार वर्ग-१ (Class 1)</option>
                        <option value="BHOGVATDAR_CLASS_2">भोगवटादार वर्ग-२ (Class 2)</option>
                        <option value="SARKAR_SHASAN">शासकीय जमीन (Govt Land)</option>
                        <option value="DEVASTHAN_INAM">इनाम / देवस्थान (Inam)</option>
                        <option value="FOREST_JANGAL">वन जमीन (Forest)</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 mb-1">{isMarathi ? 'खातेदाराचे नाव' : 'Owner Name'}</label>
                      <input
                        type="text"
                        placeholder="उदा. रमेश विठ्ठलराव मून"
                        value={newRowData.ownerName}
                        onChange={(e) => setNewRowData({ ...newRowData, ownerName: e.target.value })}
                        className="w-full text-xs rounded-xl border border-slate-300 p-2.5"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isBusy || !newRowData.gatNumber.trim()}
                    className="px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-slate-800 hover:bg-slate-900 text-white shadow-sm flex items-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                  >
                    <PlusCircle className="w-4 h-4" />
                    {actionLoading
                      ? isMarathi ? 'नोंद जोडली जात आहे...' : 'Adding Row...'
                      : isMarathi ? 'ड्राईव्ह शीटमध्ये नोंद जोडा' : 'Append Row to Drive Sheet'}
                  </button>
                </form>
              )}

              {/* Feedback Alert Messages */}
              {actionError && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">{isMarathi ? 'त्रुटी आढळली' : 'Error'}</p>
                    <p className="text-xs">{actionError}</p>
                  </div>
                </div>
              )}

              {actionResult && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs sm:text-sm space-y-2">
                  <div className="flex items-center gap-2 font-bold text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{actionResult.message}</span>
                  </div>

                  {actionResult.bulkSummary && (
                    <div className="space-y-2 pt-2 border-t border-emerald-200/60">
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div className="bg-white/80 p-2 rounded-lg">
                          <span className="text-slate-500 block text-[10px]">{isMarathi ? 'एकूण तपासलेले' : 'Processed'}</span>
                          <span className="font-bold text-slate-800">{actionResult.bulkSummary.completed} / {actionResult.bulkSummary.total}</span>
                        </div>
                        <div className="bg-white/80 p-2 rounded-lg">
                          <span className="text-slate-500 block text-[10px]">{isMarathi ? 'यशस्वी' : 'Succeeded'}</span>
                          <span className="font-bold text-emerald-700">{actionResult.bulkSummary.succeeded}</span>
                        </div>
                        <div className="bg-white/80 p-2 rounded-lg">
                          <span className="text-slate-500 block text-[10px]">{isMarathi ? 'अयशस्वी' : 'Failed'}</span>
                          <span className="font-bold text-red-600">{actionResult.bulkSummary.failed}</span>
                        </div>
                      </div>

                      {actionResult.bulkSummary.errors.length > 0 && (
                        <div className="max-h-32 overflow-y-auto bg-red-50 border border-red-200 rounded-lg p-2 text-[11px] text-red-800 space-y-1">
                          {actionResult.bulkSummary.errors.map((e, i) => (
                            <div key={i}>
                              <strong>{e.fileName}</strong> ({e.taluka}): {e.error}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {actionResult.details?.syncResult?.diffResult?.stats && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-emerald-200/60 text-xs">
                      <div className="bg-white/80 p-2 rounded-lg">
                        <span className="text-slate-500 block text-[10px]">{isMarathi ? 'शीटमधील एकूण' : 'Total in Sheet'}</span>
                        <span className="font-bold text-slate-800">{actionResult.details.syncResult.diffResult.stats.totalInSheet}</span>
                      </div>
                      <div className="bg-white/80 p-2 rounded-lg">
                        <span className="text-slate-500 block text-[10px]">{isMarathi ? 'बदललेले' : 'Modified'}</span>
                        <span className="font-bold text-amber-700">{actionResult.details.syncResult.diffResult.stats.modifiedCount}</span>
                      </div>
                      <div className="bg-white/80 p-2 rounded-lg">
                        <span className="text-slate-500 block text-[10px]">{isMarathi ? 'नवीन जोडलेले' : 'Net-New Added'}</span>
                        <span className="font-bold text-emerald-700">{actionResult.details.syncResult.diffResult.stats.netNewCount}</span>
                      </div>
                      <div className="bg-white/80 p-2 rounded-lg">
                        <span className="text-slate-500 block text-[10px]">{isMarathi ? 'अपरिवर्तित' : 'Unchanged'}</span>
                        <span className="font-bold text-slate-700">{actionResult.details.syncResult.diffResult.stats.unchangedCount}</span>
                      </div>
                    </div>
                  )}

                  {actionResult.details?.warnings?.length > 0 && (
                    <div className="mt-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1">
                      <p className="font-bold flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>{isMarathi ? 'स्वरूप चेतावणी (Format Warnings):' : 'Format Warnings:'}</span>
                      </p>
                      <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                        {actionResult.details.warnings.map((w, i) => (
                          <li key={i}>{w}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
