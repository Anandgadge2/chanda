'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
  ExternalLink,
  Menu,
  LogOut,
  ChevronDown,
  Lock,
  Settings,
} from 'lucide-react';
import ChandrapurDistrictLogo from './landing/ChandrapurDistrictLogo';
import { useAuth } from './AuthContext';
import { useTranslation } from './LanguageContext';
import LanguageSwitcher from './LanguageSwitcher';
import DpdpaRightsModal from './DpdpaRightsModal';

export default function Navbar({
  sidebarCollapsed = false,
  onToggleSidebar = () => {},
  onToggleMobileSidebar = () => {},
  hideSidebarToggle = false,
}) {
  const { user, logout, openLoginModal } = useAuth();
  const { t, locale, isMarathi } = useTranslation();
  const [profileTrayOpen, setProfileTrayOpen] = useState(false);
  const [dpdpaModalOpen, setDpdpaModalOpen] = useState(false);
  const trayRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (trayRef.current && !trayRef.current.contains(event.target)) {
        setProfileTrayOpen(false);
      }
    }
    if (profileTrayOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [profileTrayOpen]);

  // Close dropdown on ESC
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') setProfileTrayOpen(false);
    }
    if (profileTrayOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [profileTrayOpen]);

  const cleanDesignation = (
    user?.designation ||
    (isMarathi ? user?.roleNameMr : user?.roleName) ||
    (user?.role === 'COLLECTOR' ? t('roles.collector') : user?.role) ||
    t('roles.revenueOfficer')
  )
    .replace(/\s*\([^)]*[a-zA-Z][^)]*\)/g, '')
    .trim();

  const displayOfficerName = () => {
    if (!user) return '';
    if (locale === 'en') {
      if (user.roleSlug === 'superadmin' || user.role === 'COLLECTOR' || user.fullName?.includes('जिल्हाधिकारी')) {
        return user.roleName || 'District Collector, Chandrapur';
      }
      if (user.role === 'SDO' || user.fullName?.includes('उपविभागीय')) {
        return 'Sub-Divisional Officer (SDO)';
      }
      if (user.role === 'TEHSILDAR' || user.role === 'TAHSILDAR' || user.fullName?.includes('तहसीलदार')) {
        return 'Tahsildar';
      }
      return user.fullNameEn || user.fullName || 'Revenue Officer';
    }
    return user.fullName || 'जिल्हाधिकारी, चंद्रपूर';
  };

  const displayDesignation = () => {
    if (!user) return '';
    if (locale === 'en') {
      return user.roleName || user.designation || 'Revenue Officer';
    }
    return user.roleNameMr || cleanDesignation;
  };

  const officerDisplayName = displayOfficerName();
  const officerInitial = isMarathi
    ? (user?.fullName ? user.fullName.charAt(0) : 'अ')
    : (user?.fullNameEn ? user.fullNameEn.charAt(0) : (officerDisplayName ? officerDisplayName.charAt(0) : 'D'));

  return (
    <header className="sticky top-0 z-50 bg-parchment-50/95 backdrop-blur-xl border-b border-parchment-300/80 shadow-[0_2px_14px_-2px_rgba(22,27,46,0.05)]">
      {/* Civic Heritage Authority Ribbon: Deep Navy -> Saffron -> Tadoba Emerald */}
      <div className="h-[3px] w-full bg-gradient-to-r from-brand-700 via-saffron-500 to-emeraldGov-500 shadow-xs" />

      <div className="w-full px-[clamp(0.75rem,2.5vw,2rem)] py-[clamp(0.35rem,0.7vw,0.6rem)]">
        <div className="flex justify-between min-h-[clamp(2.75rem,4vw,3.5rem)] items-center gap-[clamp(0.5rem,1.2vw,1rem)]">
          {/* Left: Modern Brand & District Intelligence Title */}
          <div className="flex items-center gap-[clamp(0.45rem,1vw,0.85rem)] min-w-0 flex-1">
            {!hideSidebarToggle && user && (
              <button
                type="button"
                onClick={onToggleMobileSidebar}
                className="lg:hidden p-1.5 rounded-xl text-governance-600 hover:text-governance-900 hover:bg-parchment-200 transition cursor-pointer shrink-0"
                aria-label="Toggle menu"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}

            <Link href={user ? '/dashboard' : '/'} className="flex items-center gap-[clamp(0.5rem,1vw,0.75rem)] group min-w-0">
              <ChandrapurDistrictLogo className="w-[clamp(2rem,2.6vw,2.35rem)] h-[clamp(2rem,2.6vw,2.35rem)] shrink-0" />
              <div className="min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-extrabold text-governance-900 text-[clamp(0.78rem,1.25vw,1rem)] tracking-tight group-hover:text-brand-600 transition truncate max-w-[44vw] sm:max-w-[38vw] lg:max-w-none">
                    {t('portal.title')}
                  </span>
                  <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-semibold bg-saffron-50 text-saffron-800 px-2.5 py-0.5 rounded-full border border-saffron-200/90 flex-shrink-0 shadow-2xs">
                    {t('portal.mlrcBadge')}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-governance-600 font-medium hidden md:block truncate leading-snug">
                  {t('portal.officialTagline')}
                </p>
              </div>
            </Link>
          </div>

          {/* Right: Modern Language Switcher, Public Portal Link & Officer Profile */}
          <div className="flex items-center gap-[clamp(0.35rem,0.9vw,0.75rem)] flex-shrink-0">
            {/* Bilingual Switcher */}
            <div className="hidden sm:inline-flex items-center">
              <LanguageSwitcher variant="pill" />
            </div>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-xl border border-slate-200/90 text-slate-700 hover:text-indigo-600 hover:bg-indigo-50/60 transition-all shadow-2xs"
              title={t('nav.publicPortal')}
            >
              <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden md:inline">{t('nav.publicPortal')}</span>
            </Link>

            {user ? (
              /* Authenticated Officer Profile Trigger & Dropdown Tray */
              <div className="relative" ref={trayRef}>
                <button
                  type="button"
                  onClick={() => setProfileTrayOpen((prev) => !prev)}
                  className={`flex items-center gap-2 py-1 px-1.5 sm:px-2 rounded-xl transition-all border text-left cursor-pointer shadow-2xs ${
                    profileTrayOpen
                      ? 'bg-slate-100 border-slate-300 shadow-xs'
                      : 'bg-white hover:bg-slate-50 border-slate-200/90 hover:border-slate-300'
                  }`}
                  aria-expanded={profileTrayOpen}
                  aria-haspopup="true"
                  aria-label="Officer Profile and Settings"
                >
                  {/* Officer Avatar with Online Indicator */}
                  <div className="relative flex-shrink-0">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 text-white font-bold text-xs flex items-center justify-center shadow-xs ring-1 ring-saffron-400/40">
                      {officerInitial}
                    </div>
                    <span
                      className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-emeraldGov-500 ring-2 ring-parchment-50 rounded-full"
                      title={t('common.active')}
                    />
                  </div>

                  {/* Officer Name & Designation */}
                  <div className="text-left hidden sm:flex flex-col justify-center min-w-0">
                    <div className="flex items-center gap-1 leading-tight">
                      <span className="text-xs font-bold text-governance-900 tracking-tight block max-w-[150px] lg:max-w-[190px] truncate">
                        {displayOfficerName()}
                      </span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-governance-500 transition-transform duration-200 ${
                          profileTrayOpen ? 'rotate-180 text-brand-600' : ''
                        }`}
                      />
                    </div>
                    <span className="text-[10px] font-semibold text-saffron-700 block leading-tight mt-0.5 truncate max-w-[150px] lg:max-w-[190px]">
                      {displayDesignation()}
                    </span>
                  </div>

                  {/* Mobile-only Chevron */}
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-500 sm:hidden transition-transform duration-200 ${
                      profileTrayOpen ? 'rotate-180 text-indigo-600' : ''
                    }`}
                  />
                </button>

                {/* Profile Tray Dropdown */}
                {profileTrayOpen && (
                  <div
                    className="absolute right-0 mt-2 w-72 sm:w-80 max-w-[calc(100vw-1.5rem)] bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-200/90 p-3 space-y-3 z-50 text-xs animate-in fade-in slide-in-from-top-2 duration-150"
                    role="menu"
                  >
                    <div className="pb-2.5 border-b border-slate-100 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-800 text-white font-black text-sm flex items-center justify-center shadow-sm">
                        {officerInitial}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 text-sm truncate">
                          {displayOfficerName()}
                        </p>
                        <p className="text-[11px] font-medium text-indigo-600 truncate">
                          {user.email || user.username}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Link
                        href="/settings"
                        onClick={() => setProfileTrayOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 hover:text-slate-950 hover:bg-slate-100 font-semibold transition cursor-pointer"
                      >
                        <Settings className="w-4 h-4 text-slate-500" />
                        <span>{t('nav.settings')}</span>
                      </Link>
                    </div>

                    {/* Logout Action */}
                    <div className="pt-1 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileTrayOpen(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-rose-600 hover:text-rose-700 hover:bg-rose-50 font-bold transition cursor-pointer text-left"
                      >
                        <LogOut className="w-4 h-4 text-rose-600" />
                        <span>{t('nav.logout')}</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* DPDPA Rights Modal Dialog */}
                <DpdpaRightsModal
                  isOpen={dpdpaModalOpen}
                  onClose={() => setDpdpaModalOpen(false)}
                  user={user}
                />
              </div>
            ) : (
              /* Unauthenticated: Modern Tech CTA Button */
              <button
                type="button"
                onClick={openLoginModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 border border-indigo-500 shadow-sm shadow-indigo-500/25 transition-all active:scale-95 cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5 text-white/90" />
                <span>{t('nav.officerLogin')}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
