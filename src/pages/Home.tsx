import React, { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';
import { useSiteContent } from '../context/SiteContentContext.tsx';
import { BrandLogo } from '../components/common/BrandLogo.tsx';
import { AlgeriaCoverageMap } from '../components/map/AlgeriaCoverageMap.tsx';
import { TrackingWidget } from '../components/common/TrackingWidget.tsx';
import { AgencyLocator } from '../components/common/AgencyLocator.tsx';
import { ScrollReveal } from '../components/common/ScrollReveal.tsx';
import { getEcotrackTrackingUrl, navigateToEcotrackTracking } from '../services/externalTrackingApi.ts';
import {
  ExternalLink,
  ArrowRight,
  ArrowLeft,
  Truck,
  ShieldCheck,
  Banknote,
  Headphones,
  MapPin,
  Clock,
  Package,
  Layers,
  FileText,
  Boxes,
  CheckCircle2,
  TrendingUp,
  Zap,
  Building2,
  Navigation,
} from 'lucide-react';

interface HomeProps {
  onNavigate: (path: string) => void;
}

export const Home: React.FC<HomeProps> = ({ onNavigate }) => {
  const { t, isRtl, language } = useLanguage();
  const { isDark } = useTheme();
  const { settings } = useSiteContent();
  const stats = {
    NUMBER_OF_WILAYAS: settings.NUMBER_OF_WILAYAS || '35+',
    NUMBER_OF_AGENCIES: settings.NUMBER_OF_AGENCIES || '15',
    NUMBER_OF_SHIPMENTS: settings.NUMBER_OF_SHIPMENTS || '5000+',
    NUMBER_OF_PARTNERS: settings.NUMBER_OF_PARTNERS || '600+',
  };
  const ecotrackBaseUrl = settings.ECOTRACK_BASE_URL;
  const [heroTrackingCode, setHeroTrackingCode] = useState('');
  const [lastHeroTrackedUrl, setLastHeroTrackedUrl] = useState<string | null>(null);

  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <div className="min-h-screen bg-white dark:bg-[#0C0C0C] text-neutral-900 dark:text-white transition-colors duration-300">
      {/* ======================================================= */}
      {/* SECTION 1 — HERO                                        */}
      {/* User requirement: "قاع ابيض ماعادا شريط اعلى يكون شفاف باه لوجو يبان" */}
      {/* ======================================================= */}
      <section className="relative pt-32 pb-16 md:pt-40 md:pb-24 overflow-hidden bg-white dark:bg-gradient-to-b dark:from-[#141414] dark:via-[#0C0C0C] dark:to-[#0C0C0C] border-b border-neutral-100 dark:border-white/5">
        {/* Subtle technical background grid */}
        <div className="absolute inset-0 bg-grid-pattern opacity-40 pointer-events-none" />
        <div className="absolute -top-32 right-1/4 w-96 h-96 bg-[#FF0000]/5 dark:bg-[#FF0000]/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <ScrollReveal direction="up" duration={700}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
              {/* Left/Main Column: Slogan, Title, Lead & CTAs */}
              <div className="lg:col-span-7 space-y-6">
                {/* Brand kicker */}
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-neutral-100 dark:bg-white/5 border border-neutral-200 dark:border-white/10 rounded-full text-xs font-mono text-neutral-600 dark:text-neutral-300">
                  <span className="w-2 h-2 rounded-full bg-[#FF0000] animate-pulse" />
                  <span>{t.hero.brandSubtitle}</span>
                </div>

                {/* Slogan */}
                <div className="space-y-2">
                  <h2 className="text-sm sm:text-base font-mono font-bold tracking-[0.3em] uppercase text-[#FF0000]">
                    {t.hero.tagline}
                  </h2>
                  <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1] text-neutral-950 dark:text-white">
                    {t.hero.arabicHeadline}
                  </h1>
                </div>

                {/* Lead statement */}
                <p className="text-base sm:text-lg text-neutral-600 dark:text-neutral-300 max-w-2xl leading-relaxed">
                  {t.hero.leadStatement}
                </p>

                {/* Primary & Secondary Action CTAs */}
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    onClick={() => onNavigate('/become-a-partner')}
                    className="px-8 py-4 bg-[#FF0000] hover:bg-[#e00000] active:scale-[0.98] text-white font-bold text-sm uppercase tracking-wider rounded-xl transition-all shadow-xl shadow-red-500/20 flex items-center gap-2 cursor-pointer"
                  >
                    <span>{t.hero.joinCta}</span>
                    <ArrowIcon className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => onNavigate('/services')}
                    className="px-7 py-4 bg-neutral-100 hover:bg-neutral-200 dark:bg-[#1C1C1C] dark:hover:bg-[#252525] border border-neutral-200 dark:border-white/10 text-neutral-900 dark:text-white font-semibold text-sm rounded-xl transition-all cursor-pointer shadow-2xs"
                  >
                    {t.hero.discoverCta}
                  </button>
                </div>

                {/* Trust Indicators bar & Quick Tariff Shortcut */}
                <div className="pt-6 border-t border-neutral-200 dark:border-white/10 flex flex-wrap items-center gap-4 sm:gap-6 text-xs text-neutral-600 dark:text-neutral-400">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#FF0000]" />
                    <span>تحصيل نقدي COD مضمون ويومي</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-[#FF0000]" />
                    <span>خطوط نقل وطنية سريعة</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#FF0000]" />
                    <span>توصيل للمنزل + Stop-Desk</span>
                  </div>
                  <button
                    onClick={() => onNavigate('/tracking')}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#FF0000] hover:bg-[#e00000] text-white rounded-lg font-bold text-xs transition-all cursor-pointer shadow-sm hover:scale-[1.02]"
                  >
                    <Package className="w-3.5 h-3.5" />
                    <span>SUIVEZ EN LIGNE VOS COLIS (تتبع طلبيتك)</span>
                  </button>
                </div>
              </div>

              {/* Right Column: Hero Visual Artwork & SUIVEZ EN LIGNE VOS COLIS Card */}
              <div className="lg:col-span-5 space-y-6">
                {/* Cinematic Logistics Graphic Card */}
                <div className="relative bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-6 sm:p-7 overflow-hidden shadow-xl">
                  {/* Visual Route Schematic Representation */}
                  <div className="relative h-44 sm:h-52 bg-white dark:bg-[#0A0A0A] border border-neutral-200 dark:border-white/5 rounded-xl p-4 flex flex-col justify-between overflow-hidden shadow-2xs">
                    <div className="absolute inset-0 bg-grid-pattern opacity-30 pointer-events-none" />
                    
                    {/* Top route banner */}
                    <div className="flex items-center justify-between text-xs font-mono text-neutral-500 dark:text-neutral-400 relative z-10">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#FF0000] animate-ping" />
                        <span className="font-bold text-neutral-900 dark:text-white">
                          {language === 'ar'
                            ? settings.HERO_HUB_AR || 'المحور الرئيسي: أفلو (03)'
                            : settings.HERO_HUB_FR || 'AXE CENTRAL: AFLOU (03)'}
                        </span>
                      </span>
                      <span className="text-[#FF0000] font-bold">
                        {language === 'ar'
                          ? settings.HERO_BADGE_AR || 'نقل وطني سريع'
                          : settings.HERO_BADGE_FR || 'TRANSIT NATIONAL RAPIDE'}
                      </span>
                    </div>

                    {/* Route connection graph with animated logistics transport flow */}
                    <div className="relative z-10 py-2">
                      <div className="flex items-center justify-between px-2 text-xs font-bold text-neutral-900 dark:text-white mb-2 gap-2">
                        <span>
                          {language === 'ar'
                            ? settings.HERO_ORIGIN_AR || 'أفلو'
                            : settings.HERO_ORIGIN_FR || 'AFLOU'}
                        </span>
                        <span className="font-mono text-[#FF0000] text-[10px] animate-pulse shrink-0">
                          {language === 'ar'
                            ? `${stats.NUMBER_OF_WILAYAS} ولاية مغطاة`
                            : `${stats.NUMBER_OF_WILAYAS} WILAYAS`}
                        </span>
                        <span className="text-end">
                          {language === 'ar'
                            ? settings.HERO_ROUTES_AR || 'الجزائر · المسيلة · تلمسان'
                            : settings.HERO_ROUTES_FR || "ALGER · M'SILA · TLEMCEN"}
                        </span>
                      </div>
                      {/* Visual transport bar */}
                      <div className="relative h-2 bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden">
                        <div className="absolute top-0 bottom-0 left-0 w-3/4 bg-gradient-to-r from-[#FF0000] to-red-400 rounded-full" />
                      </div>
                    </div>

                    {/* Bottom metrics */}
                    <div className="relative z-10 flex items-center justify-between text-[11px] font-mono text-neutral-500 dark:text-neutral-400 border-t border-neutral-100 dark:border-white/5 pt-2">
                      <span className="flex items-center gap-1">
                        <Truck className="w-3.5 h-3.5 text-[#FF0000]" />
                        <span>FLOTTE CONNECTÉE</span>
                      </span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        {settings.HERO_SLA || 'LIVRAISON 24-48H'}
                      </span>
                    </div>
                  </div>

                  {/* ZR Express / Noest Style Tracking Box: SUIVEZ EN LIGNE VOS COLIS */}
                  <div className="mt-5">
                    <div className="flex items-center justify-between text-xs font-mono mb-2">
                      <span className="font-bold text-[#FF0000] uppercase tracking-wider flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF0000]" />
                        <span>SUIVEZ EN LIGNE VOS COLIS</span>
                      </span>
                      <span className="text-neutral-400 text-[11px]">En direct</span>
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const clean = heroTrackingCode.trim();
                        if (!clean) {
                          onNavigate('/tracking');
                          return;
                        }
                        const url = navigateToEcotrackTracking(clean, ecotrackBaseUrl);
                        setLastHeroTrackedUrl(url);
                      }}
                      className="flex gap-2"
                    >
                      <input
                        type="text"
                        name="trackingCode"
                        value={heroTrackingCode}
                        onChange={(e) => setHeroTrackingCode(e.target.value)}
                        dir="ltr"
                        placeholder={language === 'ar' ? 'أدخل رقم التتبع (ID Colis)' : 'Entrez l’ID du colis'}
                        className="flex-1 bg-white dark:bg-[#0A0A0A] border border-neutral-300 dark:border-white/15 rounded-xl px-3.5 py-2.5 text-xs font-mono text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:border-[#FF0000]"
                      />
                      {heroTrackingCode.trim() ? (
                        <a
                          href={getEcotrackTrackingUrl(heroTrackingCode.trim(), ecotrackBaseUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setLastHeroTrackedUrl(getEcotrackTrackingUrl(heroTrackingCode.trim(), ecotrackBaseUrl))}
                          className="px-5 py-2.5 bg-[#FF0000] hover:bg-[#e00000] text-white text-xs font-bold uppercase rounded-xl transition-all cursor-pointer shrink-0 shadow-md hover:scale-[1.02] flex items-center gap-1.5"
                        >
                          <span>{language === 'ar' ? 'تتبع طلبيتك' : 'Suivre'}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <button
                          type="submit"
                          className="px-5 py-2.5 bg-[#FF0000] hover:bg-[#e00000] text-white text-xs font-bold uppercase rounded-xl transition-all cursor-pointer shrink-0 shadow-md hover:scale-[1.02]"
                        >
                          {language === 'ar' ? 'تتبع طلبيتك' : 'Suivre'}
                        </button>
                      )}
                    </form>
                    {lastHeroTrackedUrl && (
                      <div className="mt-2 flex items-center justify-between gap-2 text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
                        <span className="truncate" dir="ltr">
                          {lastHeroTrackedUrl}
                        </span>
                        <a
                          href={lastHeroTrackedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#FF0000] hover:underline shrink-0 flex items-center gap-1 font-sans font-semibold"
                        >
                          <span>{language === 'ar' ? 'فتح' : 'Ouvrir'}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ======================================================= */}
      {/* SECTION 2 — TRUST / QUICK STATS                         */}
      {/* ======================================================= */}
      <section className="py-14 bg-neutral-50 dark:bg-[#101010] border-y border-neutral-200 dark:border-white/10 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <div className="text-xs font-mono text-[#FF0000] uppercase tracking-wider">
                  {t.stats.title}
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-white mt-1">
                  {t.stats.subtitle}
                </h3>
              </div>
              <div className="text-xs text-neutral-500 dark:text-neutral-400 max-w-sm">
                {t.stats.note}
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {/* Wilayas Stat */}
              <div className="bg-white dark:bg-[#141414] border border-neutral-200 dark:border-white/5 rounded-2xl p-5 sm:p-6 hover:border-[#FF0000]/40 transition-colors shadow-xs">
                <div className="text-xs font-mono text-neutral-500 dark:text-neutral-400 mb-2 uppercase">
                  {t.stats.wilayasLabel}
                </div>
                <div className="text-3xl sm:text-4xl lg:text-5xl font-black text-neutral-950 dark:text-white font-display tabular-nums tracking-tight">
                  {stats.NUMBER_OF_WILAYAS}
                </div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-2">
                  تغطية نشطة متنامية
                </div>
              </div>

              {/* Agencies Stat */}
              <div className="bg-white dark:bg-[#141414] border border-neutral-200 dark:border-white/5 rounded-2xl p-5 sm:p-6 hover:border-[#FF0000]/40 transition-colors shadow-xs">
                <div className="text-xs font-mono text-neutral-500 dark:text-neutral-400 mb-2 uppercase">
                  {t.stats.agenciesLabel}
                </div>
                <div className="text-3xl sm:text-4xl lg:text-5xl font-black text-neutral-950 dark:text-white font-display tabular-nums tracking-tight">
                  {stats.NUMBER_OF_AGENCIES}
                </div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-2">
                  مراكز ومكاتب استلام
                </div>
              </div>

              {/* Shipments Stat */}
              <div className="bg-white dark:bg-[#141414] border border-neutral-200 dark:border-white/5 rounded-2xl p-5 sm:p-6 hover:border-[#FF0000]/40 transition-colors shadow-xs">
                <div className="text-xs font-mono text-neutral-500 dark:text-neutral-400 mb-2 uppercase">
                  {t.stats.shipmentsLabel}
                </div>
                <div className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#FF0000] font-display tabular-nums tracking-tight">
                  {stats.NUMBER_OF_SHIPMENTS}
                </div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-2">
                  شحنة تمت معالجتها
                </div>
              </div>

              {/* Partners Stat */}
              <div className="bg-white dark:bg-[#141414] border border-neutral-200 dark:border-white/5 rounded-2xl p-5 sm:p-6 hover:border-[#FF0000]/40 transition-colors shadow-xs">
                <div className="text-xs font-mono text-neutral-500 dark:text-neutral-400 mb-2 uppercase">
                  {t.stats.partnersLabel}
                </div>
                <div className="text-3xl sm:text-4xl lg:text-5xl font-black text-neutral-950 dark:text-white font-display tabular-nums tracking-tight">
                  {stats.NUMBER_OF_PARTNERS}
                </div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-2">
                  شريك تجاري موثوق
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ======================================================= */}
      {/* SECTION 3 — WHY DROVA                                  */}
      {/* ======================================================= */}
      <section className="py-20 lg:py-28 bg-white dark:bg-[#0C0C0C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up">
            <div className="max-w-3xl mb-14">
              <span className="text-xs font-mono text-[#FF0000] uppercase tracking-wider">
                EXCELLENCE LOGISTIQUE
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-neutral-950 dark:text-white tracking-tight mt-1">
                {t.whyDrova.title}
              </h2>
              <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 mt-2">
                {t.whyDrova.subtitle}
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Value Prop 1: Speed */}
            <ScrollReveal direction="up" delay={50}>
              <div className="h-full bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-7 hover:border-[#FF0000]/60 transition-all group shadow-xs">
                <div className="w-12 h-12 rounded-xl bg-neutral-200 dark:bg-[#222222] group-hover:bg-[#FF0000] group-hover:text-white transition-colors flex items-center justify-center text-neutral-900 dark:text-white mb-6">
                  <Clock className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-neutral-950 dark:text-white mb-2">
                  {t.whyDrova.speedTitle}
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {t.whyDrova.speedDesc}
                </p>
              </div>
            </ScrollReveal>

            {/* Value Prop 2: Tracking */}
            <ScrollReveal direction="up" delay={100}>
              <div className="h-full bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-7 hover:border-[#FF0000]/60 transition-all group shadow-xs">
                <div className="w-12 h-12 rounded-xl bg-neutral-200 dark:bg-[#222222] group-hover:bg-[#FF0000] group-hover:text-white transition-colors flex items-center justify-center text-neutral-900 dark:text-white mb-6">
                  <Package className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-neutral-950 dark:text-white mb-2">
                  {t.whyDrova.trackingTitle}
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {t.whyDrova.trackingDesc}
                </p>
              </div>
            </ScrollReveal>

            {/* Value Prop 3: COD Management */}
            <ScrollReveal direction="up" delay={150}>
              <div className="h-full bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-7 hover:border-[#FF0000]/60 transition-all group shadow-xs">
                <div className="w-12 h-12 rounded-xl bg-neutral-200 dark:bg-[#222222] group-hover:bg-[#FF0000] group-hover:text-white transition-colors flex items-center justify-center text-neutral-900 dark:text-white mb-6">
                  <Banknote className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-neutral-950 dark:text-white mb-2">
                  {t.whyDrova.codTitle}
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {t.whyDrova.codDesc}
                </p>
              </div>
            </ScrollReveal>

            {/* Value Prop 4: Merchant Support */}
            <ScrollReveal direction="up" delay={200}>
              <div className="h-full bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-7 hover:border-[#FF0000]/60 transition-all group shadow-xs">
                <div className="w-12 h-12 rounded-xl bg-neutral-200 dark:bg-[#222222] group-hover:bg-[#FF0000] group-hover:text-white transition-colors flex items-center justify-center text-neutral-900 dark:text-white mb-6">
                  <Headphones className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-neutral-950 dark:text-white mb-2">
                  {t.whyDrova.supportTitle}
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {t.whyDrova.supportDesc}
                </p>
              </div>
            </ScrollReveal>

            {/* Value Prop 5: Network Expansion */}
            <ScrollReveal direction="up" delay={250} className="lg:col-span-2">
              <div className="h-full bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-7 hover:border-[#FF0000]/60 transition-all group shadow-xs">
                <div className="w-12 h-12 rounded-xl bg-neutral-200 dark:bg-[#222222] group-hover:bg-[#FF0000] group-hover:text-white transition-colors flex items-center justify-center text-neutral-900 dark:text-white mb-6">
                  <MapPin className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-neutral-950 dark:text-white mb-2">
                  {t.whyDrova.networkTitle}
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {t.whyDrova.networkDesc}
                </p>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ======================================================= */}
      {/* SECTION 4 — SERVICES                                   */}
      {/* ======================================================= */}
      <section className="py-20 lg:py-28 bg-neutral-50 dark:bg-[#0F0F0F] border-t border-neutral-200 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
              <div>
                <span className="text-xs font-mono text-[#FF0000] uppercase tracking-wider">
                  CATALOGUE DE SERVICES
                </span>
                <h2 className="text-2xl sm:text-4xl font-black text-neutral-950 dark:text-white tracking-tight mt-1">
                  {t.services.title}
                </h2>
                <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 mt-2">
                  {t.services.subtitle}
                </p>
              </div>
              <button
                onClick={() => onNavigate('/services')}
                className="text-xs font-bold text-[#FF0000] hover:text-black dark:hover:text-white uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>{t.services.learnMore}</span>
                <ArrowIcon className="w-4 h-4" />
              </button>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Service 1: E-Commerce Delivery */}
            <ScrollReveal direction="up" delay={50}>
              <div className="h-full bg-white dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-6 hover:border-[#FF0000]/60 transition-all flex flex-col justify-between shadow-xs">
                <div>
                  <div className="text-xs font-mono text-[#FF0000] mb-3">01. B2C SERVICE</div>
                  <h3 className="text-lg font-bold text-neutral-950 dark:text-white mb-2">{t.services.ecommerceTitle}</h3>
                  <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed mb-6">
                    {t.services.ecommerceDesc}
                  </p>
                </div>
                <div className="pt-4 border-t border-neutral-100 dark:border-white/5 flex items-center justify-between text-xs text-neutral-500 font-mono">
                  <span>DOMICILE & POINT RELAIS</span>
                  <span className="text-[#FF0000] font-bold">ACTIVE</span>
                </div>
              </div>
            </ScrollReveal>

            {/* Service 2: Cash on Delivery */}
            <ScrollReveal direction="up" delay={100}>
              <div className="h-full bg-white dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-6 hover:border-[#FF0000]/60 transition-all flex flex-col justify-between shadow-xs">
                <div>
                  <div className="text-xs font-mono text-[#FF0000] mb-3">02. CASH COLLECTION</div>
                  <h3 className="text-lg font-bold text-neutral-950 dark:text-white mb-2">{t.services.codTitle}</h3>
                  <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed mb-6">
                    {t.services.codDesc}
                  </p>
                </div>
                <div className="pt-4 border-t border-neutral-100 dark:border-white/5 flex items-center justify-between text-xs text-neutral-500 font-mono">
                  <span>VERSEMENTS PÉRIODIQUES</span>
                  <span className="text-[#FF0000] font-bold">ACTIVE</span>
                </div>
              </div>
            </ScrollReveal>

            {/* Service 3: B2B Delivery */}
            <ScrollReveal direction="up" delay={150}>
              <div className="h-full bg-white dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-6 hover:border-[#FF0000]/60 transition-all flex flex-col justify-between shadow-xs">
                <div>
                  <div className="text-xs font-mono text-[#FF0000] mb-3">03. FREIGHT & B2B</div>
                  <h3 className="text-lg font-bold text-neutral-950 dark:text-white mb-2">{t.services.b2bTitle}</h3>
                  <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed mb-6">
                    {t.services.b2bDesc}
                  </p>
                </div>
                <div className="pt-4 border-t border-neutral-100 dark:border-white/5 flex items-center justify-between text-xs text-neutral-500 font-mono">
                  <span>INTER-ENTREPRISES</span>
                  <span className="text-[#FF0000] font-bold">ACTIVE</span>
                </div>
              </div>
            </ScrollReveal>

            {/* Service 4: Document Delivery */}
            <ScrollReveal direction="up" delay={200}>
              <div className="h-full bg-white dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-6 hover:border-[#FF0000]/60 transition-all flex flex-col justify-between shadow-xs">
                <div>
                  <div className="text-xs font-mono text-[#FF0000] mb-3">04. EXPRESS COURRIER</div>
                  <h3 className="text-lg font-bold text-neutral-950 dark:text-white mb-2">{t.services.docTitle}</h3>
                  <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed mb-6">
                    {t.services.docDesc}
                  </p>
                </div>
                <div className="pt-4 border-t border-neutral-100 dark:border-white/5 flex items-center justify-between text-xs text-neutral-500 font-mono">
                  <span>SÉCURISÉ & CONFIDENTIEL</span>
                  <span className="text-[#FF0000] font-bold">ACTIVE</span>
                </div>
              </div>
            </ScrollReveal>

            {/* Service 5: Pickup Service */}
            <ScrollReveal direction="up" delay={250}>
              <div className="h-full bg-white dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-6 hover:border-[#FF0000]/60 transition-all flex flex-col justify-between shadow-xs">
                <div>
                  <div className="text-xs font-mono text-[#FF0000] mb-3">05. RAMASSAGE</div>
                  <h3 className="text-lg font-bold text-neutral-950 dark:text-white mb-2">{t.services.pickupTitle}</h3>
                  <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed mb-6">
                    {t.services.pickupDesc}
                  </p>
                </div>
                <div className="pt-4 border-t border-neutral-100 dark:border-white/5 flex items-center justify-between text-xs text-neutral-500 font-mono">
                  <span>COLLECTE QUOTIDIENNE</span>
                  <span className="text-[#FF0000] font-bold">ACTIVE</span>
                </div>
              </div>
            </ScrollReveal>

            {/* Service 6: Professional Solutions */}
            <ScrollReveal direction="up" delay={300}>
              <div className="h-full bg-white dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-6 hover:border-[#FF0000]/60 transition-all flex flex-col justify-between shadow-xs">
                <div>
                  <div className="text-xs font-mono text-[#FF0000] mb-3">06. GRANDS COMPTES</div>
                  <h3 className="text-lg font-bold text-neutral-950 dark:text-white mb-2">{t.services.proTitle}</h3>
                  <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed mb-6">
                    {t.services.proDesc}
                  </p>
                </div>
                <div className="pt-4 border-t border-neutral-100 dark:border-white/5 flex items-center justify-between text-xs text-neutral-500 font-mono">
                  <span>SUR MESURE & CONSEIL</span>
                  <span className="text-[#FF0000] font-bold">ACTIVE</span>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ======================================================= */}
      {/* SECTION 5 — FOR MERCHANTS                               */}
      {/* ======================================================= */}
      <section className="py-20 lg:py-28 bg-white dark:bg-[#0C0C0C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Content Breakdown */}
              <div className="lg:col-span-7 space-y-6">
                <span className="text-xs font-mono text-[#FF0000] uppercase tracking-wider">
                  ESPACE E-COMMERCE & MARCHANDS
                </span>
                <h2 className="text-2xl sm:text-4xl font-black text-neutral-950 dark:text-white tracking-tight leading-tight">
                  {t.merchants.headline}
                </h2>
                <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {t.merchants.subheadline}
                </p>

                {/* 5-Step Process */}
                <div className="space-y-3.5 pt-2">
                  {[
                    { title: t.merchants.step1Title, desc: t.merchants.step1Desc },
                    { title: t.merchants.step2Title, desc: t.merchants.step2Desc },
                    { title: t.merchants.step3Title, desc: t.merchants.step3Desc },
                    { title: t.merchants.step4Title, desc: t.merchants.step4Desc },
                    { title: t.merchants.step5Title, desc: t.merchants.step5Desc },
                  ].map((step, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-4 p-3.5 bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/5 rounded-xl hover:border-[#FF0000]/40 transition-colors shadow-2xs"
                    >
                      <span className="font-mono text-xs font-bold text-[#FF0000] mt-0.5 shrink-0">
                        0{idx + 1}
                      </span>
                      <div>
                        <div className="text-sm font-bold text-neutral-900 dark:text-white">{step.title}</div>
                        <div className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5 leading-relaxed">
                          {step.desc}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-4 flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => onNavigate('/become-a-partner')}
                    className="px-8 py-3.5 bg-[#FF0000] hover:bg-[#e00000] active:scale-[0.98] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-red-500/20"
                  >
                    <span>{t.merchants.cta}</span>
                    <ArrowIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Merchant → DROVA → Customer Visual Flow */}
              <div className="lg:col-span-5">
                <div className="bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-7 shadow-xl space-y-6">
                  <div className="text-xs font-mono text-[#FF0000] uppercase tracking-wider">
                    {t.merchants.flowTitle}
                  </div>

                  <div className="space-y-4">
                    {/* Step A: Merchant */}
                    <div className="p-4 bg-white dark:bg-[#181818] rounded-xl border border-neutral-200 dark:border-white/10 flex items-center justify-between shadow-2xs">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-neutral-100 dark:bg-[#222222] flex items-center justify-center text-neutral-800 dark:text-white">
                          <Boxes className="w-5 h-5 text-neutral-600 dark:text-neutral-300" />
                        </div>
                        <div>
                          <div className="text-xs font-mono text-neutral-400 uppercase">ÉMETTEUR</div>
                          <div className="text-sm font-bold text-neutral-900 dark:text-white">Votre Boutique / Entrepôt</div>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono text-[#FF0000] font-bold">RAMASSAGE</span>
                    </div>

                    {/* Flow Arrow */}
                    <div className="flex justify-center text-[#FF0000] opacity-80">
                      <div className="w-0.5 h-6 bg-[#FF0000]" />
                    </div>

                    {/* Step B: DROVA Express Logistics Core */}
                    <div className="p-5 bg-white dark:bg-[#1F1F1F] rounded-xl border-2 border-[#FF0000]/60 shadow-lg flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-lg bg-[#FF0000] flex items-center justify-center text-white">
                          <Truck className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="text-xs font-mono text-[#FF0000] uppercase font-bold">LIAISON NATIONALE</div>
                          <div className="text-base font-black text-neutral-900 dark:text-white">DROVA Express</div>
                          <div className="text-[11px] text-neutral-500 dark:text-neutral-400">Tri · Transit · COD</div>
                        </div>
                      </div>
                      <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/30">
                        VÉRIFIÉ
                      </span>
                    </div>

                    {/* Flow Arrow */}
                    <div className="flex justify-center text-[#FF0000] opacity-80">
                      <div className="w-0.5 h-6 bg-[#FF0000]" />
                    </div>

                    {/* Step C: End Consumer */}
                    <div className="p-4 bg-white dark:bg-[#181818] rounded-xl border border-neutral-200 dark:border-white/10 flex items-center justify-between shadow-2xs">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-neutral-100 dark:bg-[#222222] flex items-center justify-center text-emerald-500">
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <div>
                          <div className="text-xs font-mono text-neutral-400 uppercase">DESTINATAIRE FINAL</div>
                          <div className="text-sm font-bold text-neutral-900 dark:text-white">Client Particulier ou Entreprise</div>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-bold">LIVRAISON</span>
                    </div>
                  </div>

                  {/* Key Merchant Advantages */}
                  <div className="border-t border-neutral-200 dark:border-white/10 pt-4 space-y-2 text-xs text-neutral-700 dark:text-neutral-300">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#FF0000] shrink-0" />
                      <span>{t.merchants.advantage1}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#FF0000] shrink-0" />
                      <span>{t.merchants.advantage2}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#FF0000] shrink-0" />
                      <span>{t.merchants.advantage3}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ======================================================= */}
      {/* SIGNATURE 2 — AGENCY LOCATOR & STOP-DESK (YALIDINE / ZR / NOEST) */}
      {/* ======================================================= */}
      <section className="py-12 bg-neutral-50 dark:bg-[#0E0E0E] border-t border-neutral-200 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up">
            <AgencyLocator />
          </ScrollReveal>
        </div>
      </section>

      {/* ======================================================= */}
      {/* SECTION 7 — COVERAGE (INTERACTIVE 58 WILAYAS & GOOGLE MAPS) */}
      {/* ======================================================= */}
      <section className="py-20 lg:py-24 bg-white dark:bg-[#0C0C0C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div>
                <span className="text-xs font-mono text-[#FF0000] uppercase tracking-wider">
                  TERRITOIRE & AGENCES
                </span>
                <h2 className="text-2xl sm:text-4xl font-black text-neutral-950 dark:text-white tracking-tight mt-1">
                  {t.coverage.title}
                </h2>
                <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 mt-2 max-w-xl">
                  {t.coverage.subtitle}
                </p>
              </div>
              <button
                onClick={() => onNavigate('/coverage')}
                className="px-6 py-3 bg-neutral-100 hover:bg-neutral-200 dark:bg-[#1C1C1C] dark:hover:bg-[#252525] border border-neutral-200 dark:border-white/10 text-neutral-900 dark:text-white font-semibold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer shrink-0"
              >
                {t.coverage.cta}
              </button>
            </div>

            <AlgeriaCoverageMap />
          </ScrollReveal>
        </div>
      </section>

      {/* ======================================================= */}
      {/* SECTION 9 — BECOME A PARTNER PROPOSAL                   */}
      {/* ======================================================= */}
      <section className="py-20 lg:py-24 bg-neutral-50 dark:bg-[#0C0C0C] border-t border-neutral-200 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up">
            <div className="bg-white dark:bg-gradient-to-r dark:from-[#181818] dark:via-[#141414] dark:to-[#181818] border border-neutral-200 dark:border-white/15 rounded-3xl p-8 sm:p-12 lg:p-16 relative overflow-hidden shadow-xl">
              <div className="absolute top-0 right-0 w-96 h-96 bg-[#FF0000]/10 rounded-full blur-3xl pointer-events-none" />

              <div className="max-w-2xl relative z-10 space-y-4">
                <span className="text-xs font-mono text-[#FF0000] uppercase tracking-wider font-bold">
                  OPPORTUNITÉ DE PARTENARIAT
                </span>
                <h2 className="text-3xl sm:text-4xl font-black text-neutral-950 dark:text-white tracking-tight">
                  {language === 'ar' ? 'هل أنت مستعد لمضاعفة مبيعات متجرك مع DROVA ؟' : 'Prêt à développer vos ventes avec DROVA ?'}
                </h2>
                <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  {language === 'ar'
                    ? 'انضم إلى شبكة التجار المعتمدين واستفد من تسليم سريع إلى أكثر من 35 ولاية، وتحصيل نقدي يومي، وإدارة احترافية للإرجاع عبر واجهة تقنية حديثة.'
                    : 'Rejoignez notre réseau de partenaires et développez votre activité avec une solution de livraison pensée pour votre commerce. Accompagnement dédié, traçabilité et reversement régulier.'}
                </p>
                <div className="pt-4">
                  <button
                    onClick={() => onNavigate('/become-a-partner')}
                    className="px-8 py-4 bg-[#FF0000] hover:bg-[#e00000] active:scale-[0.98] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-xl shadow-red-500/20 flex items-center gap-2 cursor-pointer"
                  >
                    <span>{t.nav.becomePartner}</span>
                    <ArrowIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
};
