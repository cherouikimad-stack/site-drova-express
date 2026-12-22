import React, { useState, useEffect } from 'react';
import { BrandLogo } from '../common/BrandLogo.tsx';
import { useLanguage } from '../../i18n/LanguageContext.tsx';
import { useTheme } from '../../context/ThemeContext.tsx';
import { Menu, X, Globe, Shield, Sun, Moon } from 'lucide-react';

interface HeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ currentPath, onNavigate }) => {
  const { t, language, setLanguage, isRtl } = useLanguage();
  const { theme, toggleTheme, isDark } = useTheme();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { label: t.nav.home, path: '/' },
    { label: t.nav.services, path: '/services' },
    { label: t.nav.forMerchants, path: '/for-merchants' },
    { label: t.nav.coverage, path: '/coverage' },
    { label: t.nav.tracking, path: '/tracking' },
    { label: t.nav.about, path: '/about' },
    { label: t.nav.contact, path: '/contact' },
  ];

  const handleNavClick = (path: string) => {
    onNavigate(path);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Header background style:
  // User explicitly asked: "عادي يكون قاع ابيض ماعادا شريط اعلى يكون شفاف باه لوجو يبان"
  // Keep top navbar transparent with subtle backdrop blur so the logo is always clearly visible
  const headerBgClass = isDark
    ? isScrolled
      ? 'bg-[#0C0C0C]/85 backdrop-blur-md border-b border-white/10 shadow-lg py-3'
      : 'bg-transparent py-5'
    : isScrolled
      ? 'bg-white/70 backdrop-blur-md border-b border-neutral-200/80 shadow-sm py-3'
      : 'bg-transparent py-5';

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${headerBgClass}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          {/* Zone 1: Official Logo (transparent, high contrast) */}
          <button
            onClick={() => handleNavClick('/')}
            className="flex items-center text-left focus:outline-none cursor-pointer shrink-0"
            aria-label="DROVA Express Home"
          >
            <BrandLogo size="md" variant="auto" />
          </button>

          {/* Zone 2: Navigation Links (Desktop) */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-8 text-sm font-medium">
            {navItems.map((item) => {
              const isActive = currentPath === item.path;
              return (
                <button
                  key={item.path}
                  onClick={() => handleNavClick(item.path)}
                  className={`relative py-1 whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? isDark
                        ? 'text-white font-semibold'
                        : 'text-neutral-950 font-bold'
                      : isDark
                        ? 'text-neutral-300 hover:text-white'
                        : 'text-neutral-600 hover:text-neutral-950 font-medium'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FF0000] rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Controls (Theme Toggle, Language switcher & Primary CTA) */}
          <div className="hidden sm:flex items-center gap-2.5 shrink-0">
            {/* Theme Toggle Button (Dark / Light) */}
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-lg border transition-all cursor-pointer flex items-center justify-center ${
                isDark
                  ? 'bg-[#181818] border-white/10 text-amber-400 hover:text-amber-300 hover:border-amber-400/40'
                  : 'bg-neutral-100/80 border-neutral-200 text-neutral-800 hover:text-black hover:border-neutral-400'
              }`}
              title={isDark ? 'Passer au mode clair' : 'Passer au mode sombre'}
              aria-label="Toggle theme mode"
            >
              {isDark ? (
                <Sun className="w-4 h-4 transition-transform hover:rotate-45" />
              ) : (
                <Moon className="w-4 h-4 transition-transform hover:-rotate-12" />
              )}
            </button>

            {/* Language Switcher */}
            <div
              className={`flex items-center border rounded-lg p-0.5 text-xs ${
                isDark
                  ? 'bg-[#181818] border-white/10 text-neutral-300'
                  : 'bg-neutral-100/80 border-neutral-200 text-neutral-700'
              }`}
            >
              <Globe className="w-3.5 h-3.5 mx-1.5 opacity-60" />
              {(['ar', 'fr', 'en'] as const).map((lang) => (
                <button
                  key={lang}
                  onClick={() => setLanguage(lang)}
                  className={`px-2 py-1 rounded transition-colors uppercase font-medium text-[11px] cursor-pointer ${
                    language === lang
                      ? 'bg-[#FF0000] text-white font-bold shadow-xs'
                      : isDark
                        ? 'hover:text-white text-neutral-400'
                        : 'hover:text-black text-neutral-500'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>

            {/* Admin Portal Gateway */}
            <button
              onClick={() => handleNavClick('/admin')}
              className={`p-2 transition-colors cursor-pointer rounded-lg border ${
                isDark
                  ? 'border-white/5 text-neutral-400 hover:text-white hover:bg-white/5'
                  : 'border-neutral-200/80 text-neutral-500 hover:text-black hover:bg-neutral-100'
              }`}
              title="Admin Portal"
              aria-label="Admin Portal"
            >
              <Shield className="w-4 h-4" />
            </button>

            {/* Primary Action Button */}
            <button
              onClick={() => handleNavClick('/become-a-partner')}
              className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-white bg-[#FF0000] hover:bg-[#e00000] active:scale-[0.98] transition-all rounded-lg shadow-sm whitespace-nowrap cursor-pointer"
            >
              {t.nav.becomePartner}
            </button>
          </div>

          {/* Mobile Actions Button */}
          <div className="flex sm:hidden items-center gap-2">
            {/* Theme Toggle Mobile */}
            <button
              onClick={toggleTheme}
              className={`p-1.5 rounded-md border ${
                isDark
                  ? 'bg-neutral-900 border-white/10 text-amber-400'
                  : 'bg-neutral-100 border-neutral-200 text-neutral-700'
              }`}
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <div
              className={`flex items-center border rounded-md p-0.5 text-[10px] ${
                isDark ? 'bg-neutral-900 border-white/10' : 'bg-neutral-100 border-neutral-200'
              }`}
            >
              {(['ar', 'fr'] as const).map((lang) => (
                <button
                  key={lang}
                  onClick={() => setLanguage(lang)}
                  className={`px-1.5 py-0.5 rounded uppercase font-medium ${
                    language === lang
                      ? 'bg-[#FF0000] text-white font-bold'
                      : isDark
                        ? 'text-neutral-400'
                        : 'text-neutral-600'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2 rounded-md border focus:outline-none cursor-pointer ${
                isDark
                  ? 'bg-neutral-900 border-white/10 text-neutral-200'
                  : 'bg-neutral-100 border-neutral-200 text-neutral-800'
              }`}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Fullscreen Navigation Dropdown */}
      {mobileMenuOpen && (
        <div
          className={`lg:hidden border-b px-4 pt-4 pb-6 mt-3 animate-in fade-in slide-in-from-top-2 backdrop-blur-xl ${
            isDark
              ? 'bg-[#0C0C0C]/98 border-white/10 text-white'
              : 'bg-white/98 border-neutral-200 text-neutral-900 shadow-xl'
          }`}
        >
          <div className="flex flex-col space-y-2">
            {navItems.map((item) => {
              const isActive = currentPath === item.path;
              return (
                <button
                  key={item.path}
                  onClick={() => handleNavClick(item.path)}
                  className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isRtl ? 'text-right' : 'text-left'
                  } ${
                    isActive
                      ? 'bg-[#FF0000]/10 text-[#FF0000] font-bold border-r-2 border-[#FF0000]'
                      : isDark
                        ? 'text-neutral-300 hover:bg-white/5 hover:text-white'
                        : 'text-neutral-700 hover:bg-neutral-100 hover:text-black'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}

            <div
              className={`pt-4 border-t flex flex-col gap-2.5 ${
                isDark ? 'border-white/10' : 'border-neutral-200'
              }`}
            >
              <button
                onClick={() => handleNavClick('/become-a-partner')}
                className="w-full py-3 text-center text-xs font-bold uppercase tracking-wider text-white bg-[#FF0000] rounded-lg shadow-sm"
              >
                {t.nav.becomePartner}
              </button>

              <button
                onClick={() => handleNavClick('/admin')}
                className={`w-full py-2 text-center text-xs flex items-center justify-center gap-1.5 ${
                  isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-600 hover:text-black'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>{t.nav.adminPortal}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
