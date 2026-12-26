/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { LanguageProvider } from './i18n/LanguageContext.tsx';
import { ThemeProvider } from './context/ThemeContext.tsx';
import { SiteContentProvider } from './context/SiteContentContext.tsx';
import { Header } from './components/layout/Header.tsx';
import { Footer } from './components/layout/Footer.tsx';
import { Home } from './pages/Home.tsx';
import { Services } from './pages/Services.tsx';
import { ForMerchants } from './pages/ForMerchants.tsx';
import { Coverage } from './pages/Coverage.tsx';
import { Tracking } from './pages/Tracking.tsx';
import { About } from './pages/About.tsx';
import { Contact } from './pages/Contact.tsx';
import { BecomePartner } from './pages/BecomePartner.tsx';
import { PrivacyPolicy } from './pages/PrivacyPolicy.tsx';
import { Terms } from './pages/Terms.tsx';
import { NotFound } from './pages/NotFound.tsx';
import { AdminDashboard } from './pages/AdminDashboard.tsx';
import { ErrorBoundary } from './components/common/ErrorBoundary.tsx';

export default function App() {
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

  const renderCurrentPage = () => {
    const basePath = currentPath.split('?')[0];
    switch (basePath) {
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

  const isAdminView = currentPath.split('?')[0] === '/admin';

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <LanguageProvider>
          <SiteContentProvider>
            <div className="min-h-screen bg-white text-neutral-900 dark:bg-[#0C0C0C] dark:text-neutral-100 flex flex-col font-sans selection:bg-[#FF0000] selection:text-white transition-colors duration-300">
              {!isAdminView && (
                <Header currentPath={currentPath} onNavigate={handleNavigate} />
              )}

              <main className="flex-1">
                {renderCurrentPage()}
              </main>

              {!isAdminView && (
                <Footer onNavigate={handleNavigate} />
              )}
            </div>
          </SiteContentProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
