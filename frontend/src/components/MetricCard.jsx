'use client';

import clsx from 'clsx';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useTranslation } from './LanguageContext';

/**
 * Premium Solid-Color KPI Metric Card
 * High-impact, rich solid hues with crisp white typography and frosted translucent accents.
 * Designed to look executive, high-tech, and distinctively modern.
 */
const KPI_VARIANTS = {
  blue: {
    bg: 'bg-brand-600',
    hoverBg: 'hover:bg-brand-700',
    border: 'border-brand-500/80',
    shadow: 'shadow-md shadow-brand-700/20 hover:shadow-xl hover:shadow-brand-700/30',
    activeRing: 'ring-2 ring-inset ring-saffron-300 shadow-xl shadow-brand-950/30',
    title: 'text-brand-100 group-hover:text-white',
    value: 'text-white',
    subtext: 'text-brand-200/90',
    badge: 'bg-white/15 text-white border-white/20 group-hover:bg-white/25',
    actionBtn: 'bg-white/15 text-white border-white/20 hover:bg-parchment-50 hover:text-brand-700',
    footer: 'border-brand-500/60 text-brand-100/90 group-hover:text-white',
    pulse: 'bg-saffron-300',
  },
  amber: {
    bg: 'bg-saffron-600',
    hoverBg: 'hover:bg-saffron-700',
    border: 'border-saffron-500/80',
    shadow: 'shadow-md shadow-saffron-700/20 hover:shadow-xl hover:shadow-saffron-700/30',
    activeRing: 'ring-2 ring-inset ring-white shadow-xl shadow-saffron-900/30',
    title: 'text-saffron-100 group-hover:text-white',
    value: 'text-white',
    subtext: 'text-saffron-100/90',
    badge: 'bg-white/15 text-white border-white/20 group-hover:bg-white/25',
    actionBtn: 'bg-white/15 text-white border-white/20 hover:bg-parchment-50 hover:text-saffron-800',
    footer: 'border-saffron-500/60 text-saffron-100/90 group-hover:text-white',
    pulse: 'bg-white',
  },
  indigo: {
    bg: 'bg-brand-700',
    hoverBg: 'hover:bg-brand-800',
    border: 'border-brand-600/80',
    shadow: 'shadow-md shadow-brand-800/20 hover:shadow-xl hover:shadow-brand-800/30',
    activeRing: 'ring-2 ring-inset ring-saffron-300 shadow-xl shadow-brand-950/30',
    title: 'text-brand-100 group-hover:text-white',
    value: 'text-white',
    subtext: 'text-brand-200/90',
    badge: 'bg-white/15 text-white border-white/20 group-hover:bg-white/25',
    actionBtn: 'bg-white/15 text-white border-white/20 hover:bg-parchment-50 hover:text-brand-800',
    footer: 'border-brand-600/60 text-brand-100/90 group-hover:text-white',
    pulse: 'bg-saffron-300',
  },
  emerald: {
    bg: 'bg-emeraldGov-500',
    hoverBg: 'hover:bg-emeraldGov-600',
    border: 'border-emeraldGov-500/80',
    shadow: 'shadow-md shadow-emeraldGov-600/20 hover:shadow-xl hover:shadow-emeraldGov-600/30',
    activeRing: 'ring-2 ring-inset ring-white shadow-xl shadow-emeraldGov-700/30',
    title: 'text-emerald-100 group-hover:text-white',
    value: 'text-white',
    subtext: 'text-emerald-100/90',
    badge: 'bg-white/15 text-white border-white/20 group-hover:bg-white/25',
    actionBtn: 'bg-white/15 text-white border-white/20 hover:bg-parchment-50 hover:text-emeraldGov-700',
    footer: 'border-emeraldGov-500/60 text-emerald-100/90 group-hover:text-white',
    pulse: 'bg-white',
  },
  rose: {
    bg: 'bg-rose-700',
    hoverBg: 'hover:bg-rose-800',
    border: 'border-rose-600/80',
    shadow: 'shadow-md shadow-rose-700/20 hover:shadow-xl hover:shadow-rose-700/30',
    activeRing: 'ring-2 ring-inset ring-white shadow-xl shadow-rose-950/30',
    title: 'text-rose-100 group-hover:text-white',
    value: 'text-white',
    subtext: 'text-rose-200/90',
    badge: 'bg-white/15 text-white border-white/20 group-hover:bg-white/25',
    actionBtn: 'bg-white/15 text-white border-white/20 hover:bg-parchment-50 hover:text-rose-800',
    footer: 'border-rose-600/60 text-rose-100/90 group-hover:text-white',
    pulse: 'bg-white',
  },
  cyan: {
    bg: 'bg-cyber-500',
    hoverBg: 'hover:bg-cyber-600',
    border: 'border-cyber-400/80',
    shadow: 'shadow-md shadow-cyber-600/20 hover:shadow-xl hover:shadow-cyber-600/30',
    activeRing: 'ring-2 ring-inset ring-white shadow-xl shadow-cyber-600/30',
    title: 'text-sky-100 group-hover:text-white',
    value: 'text-white',
    subtext: 'text-sky-100/90',
    badge: 'bg-white/15 text-white border-white/20 group-hover:bg-white/25',
    actionBtn: 'bg-white/15 text-white border-white/20 hover:bg-parchment-50 hover:text-cyber-600',
    footer: 'border-cyber-400/50 text-sky-100/90 group-hover:text-white',
    pulse: 'bg-white',
  },
  slate: {
    bg: 'bg-governance-900',
    hoverBg: 'hover:bg-governance-950',
    border: 'border-slate-800',
    shadow: 'shadow-md shadow-slate-950/20 hover:shadow-xl hover:shadow-slate-950/30',
    activeRing: 'ring-2 ring-inset ring-white shadow-xl shadow-slate-950/40',
    title: 'text-slate-300 group-hover:text-white',
    value: 'text-white',
    subtext: 'text-slate-400',
    badge: 'bg-white/10 text-white border-white/15 group-hover:bg-white/20',
    actionBtn: 'bg-white/10 text-white border-white/15 hover:bg-white hover:text-slate-900',
    footer: 'border-slate-800 text-slate-300 group-hover:text-white',
    pulse: 'bg-white',
  },
  purple: {
    bg: 'bg-purple-600',
    hoverBg: 'hover:bg-purple-700',
    border: 'border-purple-500/80',
    shadow: 'shadow-md shadow-purple-600/20 hover:shadow-xl hover:shadow-purple-600/30',
    activeRing: 'ring-2 ring-inset ring-white shadow-xl shadow-purple-950/30',
    title: 'text-purple-100 group-hover:text-white',
    value: 'text-white',
    subtext: 'text-purple-200/90',
    badge: 'bg-white/15 text-white border-white/20 group-hover:bg-white/25',
    actionBtn: 'bg-white/15 text-white border-white/20 hover:bg-white hover:text-purple-700',
    footer: 'border-purple-500/60 text-purple-100/90 group-hover:text-white',
    pulse: 'bg-white',
  },
};

export default function MetricCard({
  variant = 'blue',
  titleMr,
  titleEn,
  value,
  subtext,
  subtextEn,
  area,
  areaEn,
  unit,
  icon: Icon,
  isActive = false,
  onClick,
  actionHref,
  actionTitleMr,
  actionTitleEn,
  compact = false,
  loading = false,
}) {
  const { isMarathi } = useTranslation();
  const theme = KPI_VARIANTS[variant] || KPI_VARIANTS.blue;

  const displayTitle = isMarathi ? titleMr : (titleEn || titleMr);
  const displaySubtext = isMarathi ? subtext : (subtextEn || subtext);
  const displayActionTitle = isMarathi ? actionTitleMr : (actionTitleEn || actionTitleMr);

  // Separate Area and Subtext intelligently if passed together with ' • '
  let displayArea = isMarathi ? (area || '') : (areaEn || area || '');
  let displaySub = displaySubtext;

  if (!displayArea && typeof displaySubtext === 'string' && displaySubtext.includes(' • ')) {
    const parts = displaySubtext.split(' • ');
    if (parts[0].includes('Ha') || parts[0].includes('हेक्टर') || parts[0].includes('क्षेत्रफळ') || parts[0].includes('Area')) {
      displayArea = parts[0];
      displaySub = parts.slice(1).join(' • ');
    }
  }

  const isInteractive = typeof onClick === 'function';

  const handleKeyDown = (e) => {
    if (!isInteractive) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <div
      role={isInteractive ? 'button' : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      aria-pressed={isInteractive ? isActive : undefined}
      onClick={isInteractive ? onClick : undefined}
      onKeyDown={handleKeyDown}
      className={clsx(
        `group relative flex flex-col justify-between overflow-hidden rounded-2xl ${compact ? 'p-2.5 sm:p-3' : 'p-4 sm:p-5'} text-left select-none text-white border min-w-0`,
        'transition-all duration-200 ease-[cubic-bezier(0.25,1,0.5,1)] motion-reduce:transition-none',
        theme.bg,
        theme.border,
        theme.shadow,
        theme.hoverBg,
        isActive ? theme.activeRing : '',
        isInteractive && 'cursor-pointer hover:-translate-y-0.5 active:scale-[0.985] focus:outline-hidden focus-visible:ring-2 focus-visible:ring-white'
      )}
    >
      {/* Subtle top specular sheen */}
      <div className="absolute top-0 inset-x-0 h-px bg-white/25 pointer-events-none" />

      {/* Card Header: Label + Active Indicator or Action Icon */}
      <div className="flex items-start justify-between gap-1.5 min-w-0">
        <div className="flex items-start gap-1.5 min-w-0 flex-1">
          <span
            className={clsx(
              'text-[11px] sm:text-xs font-bold tracking-tight transition-colors line-clamp-2 min-h-[1.85rem] sm:min-h-[2rem] leading-snug break-words',
              theme.title
            )}
            title={displayTitle}
          >
            {displayTitle}
          </span>
          {isActive && (
            <span className="relative flex h-2 w-2 shrink-0 mt-0.5">
              <span className={clsx('animate-ping absolute inline-flex h-full w-full rounded-full opacity-75', theme.pulse)} />
              <span className={clsx('relative inline-flex rounded-full h-2 w-2', theme.pulse)} />
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0 ml-1">
          {actionHref && (
            <Link
              href={actionHref}
              onClick={(e) => e.stopPropagation()}
              title={displayActionTitle || (isMarathi ? 'नोंदवहीत उघडा' : 'Open in Register')}
              className={clsx(
                'w-5 h-5 rounded-md border flex items-center justify-center transition-all duration-200',
                'opacity-0 group-hover:opacity-100 hover:scale-105 active:scale-95',
                theme.actionBtn
              )}
            >
              <ArrowUpRight className="w-3 h-3" />
            </Link>
          )}

          {Icon && (
            <div
              className={clsx(
                compact
                  ? 'w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105'
                  : 'w-7 h-7 sm:w-8 sm:h-8 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105',
                theme.badge
              )}
            >
              <Icon className={compact ? 'w-3 h-3 text-white' : 'w-3.5 h-3.5 sm:w-4 sm:h-4 text-white'} />
            </div>
          )}
        </div>
      </div>

      {/* Card Body: Big Solid Value + Dedicated Area Row + Subtext */}
      <div className={`flex flex-col justify-center ${compact ? 'mt-1.5' : 'mt-2.5'} min-w-0`}>
        {loading ? (
          <div className="py-0.5 space-y-1.5 min-w-0">
            {/* 3-Dot Staggered Bounce Loader for Value */}
            <div className="flex items-center gap-1.5 h-6">
              <span className="w-2 h-2 rounded-full bg-white animate-bounce [animation-delay:-0.3s]" />
              <span className="w-2 h-2 rounded-full bg-white animate-bounce [animation-delay:-0.15s]" />
              <span className="w-2 h-2 rounded-full bg-white animate-bounce" />
              <span className="text-[10px] font-medium text-white/60 ml-1 font-mono">{isMarathi ? 'लोड होत आहे...' : 'Loading...'}</span>
            </div>
            {/* Pulsing Skeleton Placeholders for Area Badge & Subtext */}
            <div className="flex items-center gap-2">
              <div className="h-4 w-20 bg-white/20 rounded-md animate-pulse" />
              <div className="h-2.5 w-16 bg-white/15 rounded-md animate-pulse" />
            </div>
          </div>
        ) : (
          <>
            {/* Row 1: Primary Count & Unit (Full width available, zero collision) */}
            <div className="flex items-baseline gap-1 min-w-0">
              <p className={`font-black tracking-tight font-mono tabular-nums leading-none text-white ${compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'}`}>
                {typeof value === 'number' ? value.toLocaleString('en-IN') : value}
              </p>
              {unit && (
                <span className="text-[10px] font-semibold text-white/70 uppercase tracking-wide">
                  {unit}
                </span>
              )}
            </div>

            {/* Row 2: Dedicated Area Badge (Placed on its own line, zero collision with numbers) */}
            {displayArea && (
              <div className="mt-1 flex items-center">
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] sm:text-[10.5px] font-bold font-mono tracking-tight bg-black/25 text-white/95 border border-white/20 shadow-2xs shrink-0">
                  <span className="text-[9px] font-normal text-white/60">{isMarathi ? 'क्षेत्र:' : 'Area:'}</span>
                  <span>{displayArea}</span>
                </span>
              </div>
            )}

            {/* Row 3: Statutory Description / Subtext */}
            {displaySub && (
              <p
                className={clsx(
                  'mt-1 text-[10px] sm:text-[10.5px] font-medium leading-tight line-clamp-1 transition-colors',
                  theme.subtext
                )}
                title={displaySub}
              >
                {displaySub}
              </p>
            )}
          </>
        )}
      </div>

      {/* Interactive Micro-Footer Strip */}
      {isInteractive && (
        <div
          className={clsx(
            `${compact ? 'mt-1.5 pt-1.5 text-[9.5px]' : 'mt-2.5 pt-2 text-[10px]'} border-t flex items-center justify-between font-medium transition-colors min-w-0`,
            theme.footer
          )}
        >
          <span className="leading-tight font-semibold flex items-center gap-1 min-w-0">
            {loading ? (
              <span className="text-white/70 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-white/70 animate-ping shrink-0" />
                <span>{isMarathi ? 'डेटा लोड होत आहे' : 'Fetching data...'}</span>
              </span>
            ) : isActive ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse shrink-0" />
                <span className="truncate">{isMarathi ? 'सक्रिय (रीसेट)' : 'Active (Reset)'}</span>
              </>
            ) : (
              <span className="truncate">{isMarathi ? 'नोंदी फिल्टर करा' : 'Click to filter'}</span>
            )}
          </span>
          {actionHref && !loading && (
            <span className="font-semibold flex items-center gap-0.5 opacity-80 group-hover:opacity-100 transition-opacity shrink-0 ml-1">
              <span>{isMarathi ? 'नोंदवही' : 'Register'}</span>
              <span className="transition-transform duration-150 group-hover:translate-x-0.5">→</span>
            </span>
          )}
        </div>
      )}
    </div>
  );
}
