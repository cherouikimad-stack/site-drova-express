/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, Suspense, lazy } from 'react';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext.tsx';
import { ThemeProvider } from './context/ThemeContext.tsx';
import { SiteContentProvider, useSiteContent } from './context/SiteContentContext.tsx';
import { Header } from './components/layout/Header.tsx';
import { Footer } from './components/layout/Footer.tsx';
import { Home } from './pages/Home.tsx';
import { ErrorBoundary } from './components/common/ErrorBoundary.tsx';

// Lazy-load secondary and admin routes to keep the initial public bundle lean
const Services = lazy(() => import('./pages/Services.tsx').then((m) => ({ default: m.Services })));
const ForMerchants = lazy(() => import('./pages/ForMerchants.tsx').then((m) => ({ default: m.ForMerchants })));
const Coverage = lazy(() => import('./pages/Coverage.tsx').then((m) => ({ default: m.Coverage })));
const Tracking = lazy(() => import('./pages/Tracking.tsx').then((m) => ({ default: m.Tracking })));
const About = lazy(() => import('./pages/About.tsx').then((m) => ({ default: m.About })));
const Contact = lazy(() => import('./pages/Contact.tsx').then((m) => ({ default: m.Contact })));
const BecomePartner = lazy(() => import('./pages/BecomePartner.tsx').then((m) => ({ default: m.BecomePartner })));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy.tsx').then((m) => ({ default: m.PrivacyPolicy })));
const Terms = lazy(() => import('./pages/Terms.tsx').then((m) => ({ default: m.Terms })));
const NotFound = lazy(() => import('./pages/NotFound.tsx').then((m) => ({ default: m.NotFound })));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard.tsx').then((m) => ({ default: m.AdminDashboard })));

function RouteFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center" role="status" aria-live="polite">
      <div className="w-8 h-8 rounded-full border-2 border-[#FF0000]/25 border-t-[#FF0000] animate-spin" />
      <span className="sr-only">Loading...</span>
    </div>
  );
}

function AppShell() {
  const { settings } = useSiteContent();
  const { language } = useLanguage();
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return `${window.location.pathname || '/'}${window.location.search || ''}`;
  });

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(`${window.location.pathname || '/'}${window.location.search || ''}`);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleNavigate = (path: string) => {
    if (path !== currentPath) {
      window.history.pushState({}, '', path);
      setCurrentPath(path);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const normalizedBasePath = (currentPath.split('?')[0] || '/').replace(/\/+$/, '') || '/';

  const renderCurrentPage = () => {
    switch (normalizedBasePath) {
      case '/':
        return <Home onNavigate={handleNavigate} />;
      case '/services':
        return <Services onNavigate={handleNavigate} />;
      case '/for-merchants':
        return <ForMerchants onNavigate={handleNavigate} />;
      case '/coverage':
        return <Coverage onNavigate={handleNavigate} />;
      case '/tracking':
        return <Tracking onNavigate={handleNavigate} />;
      case '/about':
        return <About onNavigate={handleNavigate} />;
      case '/contact':
        return <Contact onNavigate={handleNavigate} />;
      case '/become-a-partner':
        return <BecomePartner onNavigate={handleNavigate} />;
      case '/privacy':
        return <PrivacyPolicy />;
      case '/terms':
        return <Terms />;
      case '/admin':
        return <AdminDashboard onNavigate={handleNavigate} />;
      default:
        return <NotFound onNavigate={handleNavigate} />;
    }
  };

  const isAdminView = normalizedBasePath === '/admin';
  const promoEnabled = settings.PROMO_BANNER_ENABLED === 'true';
  const promoText =
    language === 'ar'
      ? (settings.PROMO_BANNER_TEXT_AR || '').trim()
      : (settings.PROMO_BANNER_TEXT_FR || settings.PROMO_BANNER_TEXT_AR || '').trim();

  return (
    <div className="min-h-screen bg-white text-neutral-900 dark:bg-[#0C0C0C] dark:text-neutral-100 flex flex-col font-sans selection:bg-[#FF0000] selection:text-white transition-colors duration-300">
      {!isAdminView && promoEnabled && promoText && (
        <div
          role="region"
          aria-label={language === 'ar' ? 'إعلان' : 'Annonce'}
          className="bg-[#FF0000] text-white text-xs sm:text-sm font-semibold py-2 px-4 text-center"
        >
          {promoText}
        </div>
      )}

      {!isAdminView && (
        <Header currentPath={currentPath} onNavigate={handleNavigate} />
      )}

      <main className="flex-1">
        <Suspense fallback={<RouteFallback />}>
          {renderCurrentPage()}
        </Suspense>
      </main>

      {!isAdminView && (
        <Footer onNavigate={handleNavigate} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <LanguageProvider>
          <SiteContentProvider>
            <AppShell />
          </SiteContentProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
