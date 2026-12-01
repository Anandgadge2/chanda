'use client';

import { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import RouteGuard from './RouteGuard';
import AuthModal from './landing/AuthModal';
import LandingFooter from './landing/LandingFooter';
import CookieConsentBanner from './CookieConsentBanner';
import { useAuth } from './AuthContext';
import { useTranslation } from './LanguageContext';

const STANDALONE_PUBLIC_ROUTES = ['/', '/privacy-policy', '/terms', '/accessibility-statement'];

const ROUTE_ANY_PERMISSIONS = {
  '/parcels': ['parcel.view'],
  '/cases': ['case.view'],
  '/bulk-upload': ['prapatra.upload', 'drive.view', 'drive.pull', 'drive.push', 'drive.edit_sheet'],
  '/reports': ['prapatra.view'],
};

export default function PortalLayout({ children }) {
  const pathname = usePathname();
  const { user, loading, isLoginModalOpen, closeLoginModal } = useAuth();
  const { t } = useTranslation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const prevUserRef = useRef(user);

  // Restore saved sidebar collapsed state on client mount (defaults to collapsed)
  useEffect(() => {
    try {
      const saved = localStorage.getItem('chanda_sidebar_collapsed');
      if (saved !== null) {
        setSidebarCollapsed(saved === 'true');
      } else {
        setSidebarCollapsed(true);
      }
    } catch {
      setSidebarCollapsed(true);
    }
  }, []);

  // On login: always reset sidebar to collapsed initially
  useEffect(() => {
    if (!prevUserRef.current && user) {
      setSidebarCollapsed(true);
      try {
        localStorage.setItem('chanda_sidebar_collapsed', 'true');
      } catch {}
    }
    prevUserRef.current = user;
  }, [user]);

  const handleToggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('chanda_sidebar_collapsed', String(next));
      } catch {}
      return next;
    });
  };

  const normalizedPathname = (pathname || '/').replace(/\/+$/, '') || '/';
  const isStandalone = STANDALONE_PUBLIC_ROUTES.includes(normalizedPathname);
  const isGlossary = normalizedPathname === '/glossary';

  // Public Landing / Legal Pages (No internal layout)
  if (isStandalone) {
    return (
      <div className="min-h-screen flex flex-col text-governance-900 selection:bg-saffron-500 selection:text-white">
        <main id="main-content" className="flex-1 flex flex-col">
          {children}
        </main>
        <AuthModal isOpen={isLoginModalOpen} onClose={closeLoginModal} />
        <CookieConsentBanner />
      </div>
    );
  }

  // Loading Session Check State
  if (loading && !isGlossary) {
    return (
      <div className="min-h-screen flex flex-col text-governance-900 font-sans">
        <div className="flex-1 flex flex-col items-center justify-center p-6">
          <div className="w-10 h-10 rounded-full border-[3px] border-brand-200 border-t-brand-600 animate-spin mb-3 shadow-xs" />
          <p className="text-xs font-semibold text-governance-600">{t('common.sessionCheck')}</p>
        </div>
      </div>
    );
  }

  // Unauthenticated user on public /glossary page
  if (!user && isGlossary) {
    return (
      <div className="min-h-screen flex flex-col text-slate-900 font-sans">
        <Navbar
          sidebarCollapsed={true}
          onToggleSidebar={() => {}}
          onToggleMobileSidebar={() => {}}
          hideSidebarToggle={true}
        />
        <div className="w-full px-3 sm:px-5 lg:px-6 flex-1 py-4 sm:py-6">
          <main id="main-content" className="w-full">
            {children}
          </main>
        </div>
        <LandingFooter />
        <AuthModal isOpen={isLoginModalOpen} onClose={closeLoginModal} />
        <CookieConsentBanner />
      </div>
    );
  }

  // Unauthenticated user attempting to view protected route
  if (!user) {
    return (
      <div className="min-h-screen flex flex-col text-slate-900 font-sans">
        <Navbar
          sidebarCollapsed={true}
          onToggleSidebar={() => {}}
          onToggleMobileSidebar={() => {}}
          hideSidebarToggle={true}
        />
        <main id="main-content" className="flex-1 flex items-center justify-center p-4">
          <RouteGuard>{children}</RouteGuard>
        </main>
        <AuthModal isOpen={isLoginModalOpen} onClose={closeLoginModal} />
        <CookieConsentBanner />
      </div>
    );
  }

  // Authenticated Officer Layout: Full Workspace with Floating Dock Sidebar
  return (
    <div className="min-h-screen flex flex-col text-governance-900 font-sans w-full max-w-full overflow-x-hidden lg:overflow-x-visible">
      <Navbar
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={handleToggleSidebar}
        onToggleMobileSidebar={() => setMobileSidebarOpen((prev) => !prev)}
      />
      <div className="w-full max-w-full px-3 sm:px-5 lg:px-7 flex-1 py-4 sm:py-5 flex items-start gap-4 lg:gap-5 min-w-0 overflow-x-hidden lg:overflow-x-visible">
        <Sidebar
          collapsed={sidebarCollapsed}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          onOpenMobile={() => setMobileSidebarOpen(true)}
          onToggleCollapse={handleToggleSidebar}
        />
        <main id="main-content" className="flex-1 min-w-0 w-full max-w-full overflow-x-hidden relative pb-24 lg:pb-8 pb-safe">
          <RouteGuard anyPermissions={ROUTE_ANY_PERMISSIONS[normalizedPathname] || []}>{children}</RouteGuard>
        </main>
      </div>

      <AuthModal isOpen={isLoginModalOpen} onClose={closeLoginModal} />
      <CookieConsentBanner />
    </div>
  );
}
