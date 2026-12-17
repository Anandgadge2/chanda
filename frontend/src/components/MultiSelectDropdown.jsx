'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, Search, Check, X } from 'lucide-react';
import gsap from 'gsap';

const MAX_RENDERED_UNFILTERED = 300;

/**
 * Searchable multi-select dropdown with Select All and GSAP open animation.
 */
export default function MultiSelectDropdown({
  label,
  options = [], // [{ value, label, sublabel }]
  selectedValues = [],
  onChange,
  placeholder = 'Select...',
  allLabel = 'Select All',
  searchPlaceholder = 'Search...',
  disabled = false
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef(null);
  const menuRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (open && listRef.current) {
      listRef.current.scrollTop = 0;
    }
    if (open && menuRef.current) {
      gsap.fromTo(
        menuRef.current,
        { opacity: 0, y: -4, scale: 0.99 },
        { opacity: 1, y: 0, scale: 1, duration: 0.16, ease: 'power2.out' }
      );
    }
  }, [open]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = 0;
    }
  }, [query]);

  const selectedSet = useMemo(() => new Set(selectedValues), [selectedValues]);

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.sublabel && opt.sublabel.toLowerCase().includes(q))
    );
  }, [options, query]);

  const visibleOptions = useMemo(() => {
    if (query.trim()) return filteredOptions.slice(0, MAX_RENDERED_UNFILTERED);
    return filteredOptions.slice(0, MAX_RENDERED_UNFILTERED);
  }, [filteredOptions, query]);

  const allFilteredSelected =
    filteredOptions.length > 0 &&
    filteredOptions.every((opt) => selectedSet.has(opt.value));

  const toggleAll = () => {
    if (allFilteredSelected) {
      const filteredSet = new Set(filteredOptions.map((o) => o.value));
      onChange(selectedValues.filter((v) => !filteredSet.has(v)));
    } else {
      const merged = new Set(selectedValues);
      filteredOptions.forEach((o) => merged.add(o.value));
      onChange(Array.from(merged));
    }
  };

  const toggleItem = (val) => {
    if (selectedSet.has(val)) {
      onChange(selectedValues.filter((v) => v !== val));
    } else {
      onChange([...selectedValues, val]);
    }
  };

  const triggerText = useMemo(() => {
    if (selectedValues.length === 0) return placeholder;
    if (options.length > 0 && selectedValues.length === options.length) {
      return `${allLabel} (${options.length})`;
    }
    if (selectedValues.length === 1) {
      const match = options.find((o) => o.value === selectedValues[0]);
      return match ? match.label : selectedValues[0];
    }
    const first = options.find((o) => o.value === selectedValues[0]);
    return `${selectedValues.length} selected${first ? ` (${first.label}...)` : ''}`;
  }, [selectedValues, options, placeholder, allLabel]);

  return (
    <div ref={containerRef} className="relative">
      {label && (
        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
          {label}
        </label>
      )}

      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-xs sm:text-sm font-semibold rounded-xl border transition-all text-left cursor-pointer ${
          open
            ? 'border-emerald-500 bg-white ring-2 ring-emerald-500/20 text-slate-900'
            : 'border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300 text-slate-800'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <span className="truncate">{triggerText}</span>
        <div className="flex items-center gap-1 shrink-0">
          {selectedValues.length > 0 && !disabled && (
            <span
              role="button"
              tabIndex={-1}
              onClick={(e) => {
                e.stopPropagation();
                onChange([]);
              }}
              className="p-0.5 rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-700"
              title="Clear selection"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}
          <ChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform duration-150 ${
              open ? 'rotate-180 text-emerald-600' : ''
            }`}
          />
        </div>
      </button>

      {open && (
        <div
          ref={menuRef}
          className="absolute z-50 mt-1.5 w-full min-w-[260px] max-h-72 flex flex-col bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden"
        >
          {/* Search box */}
          <div className="p-2 border-b border-slate-100 bg-slate-50/80 shrink-0">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                autoFocus
                className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus-visible:!outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Select All row */}
          {filteredOptions.length > 0 && (
            <button
              type="button"
              onClick={toggleAll}
              className="w-full px-3 py-2.5 shrink-0 flex items-center gap-2.5 text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100/70 border-b border-emerald-100 transition-colors cursor-pointer text-left leading-snug"
            >
              <span
                className={`w-4 h-4 rounded flex items-center justify-center border transition-colors shrink-0 ${
                  allFilteredSelected
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-white border-slate-300'
                }`}
              >
                {allFilteredSelected && <Check className="w-3 h-3 stroke-[3]" />}
              </span>
              <span className="truncate">
                {allLabel} ({filteredOptions.length})
              </span>
            </button>
          )}

          {/* Options list */}
          <div ref={listRef} className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-100/80">
            {visibleOptions.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-slate-400">
                No matching items
              </div>
            ) : (
              visibleOptions.map((opt) => {
                const isSelected = selectedSet.has(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => toggleItem(opt.value)}
                    className={`w-full px-3 py-2 flex items-center justify-between gap-2.5 text-left text-xs leading-snug transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-50/60 text-slate-900 font-semibold'
                        : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center border transition-colors shrink-0 ${
                          isSelected
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'bg-white border-slate-300'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                      <span className="truncate">{opt.label}</span>
                    </div>
                    {opt.sublabel && (
                      <span className="text-[10px] text-slate-400 shrink-0 font-normal">
                        {opt.sublabel}
                      </span>
                    )}
                  </button>
                );
              })
            )}
            {filteredOptions.length > MAX_RENDERED_UNFILTERED && (
              <div className="px-3 py-2 text-[11px] text-center text-slate-500 bg-slate-50">
                Showing {MAX_RENDERED_UNFILTERED} of {filteredOptions.length} — type to filter, or use Select All above.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
