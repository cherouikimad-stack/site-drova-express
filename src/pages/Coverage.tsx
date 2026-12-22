import React from 'react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { AlgeriaCoverageMap } from '../components/map/AlgeriaCoverageMap.tsx';
import { AgencyLocator } from '../components/common/AgencyLocator.tsx';
import { ShippingCalculator } from '../components/common/ShippingCalculator.tsx';
import { ScrollReveal } from '../components/common/ScrollReveal.tsx';
import { MapPin, Building, Truck, ShieldAlert, ArrowRight, ArrowLeft } from 'lucide-react';

interface CoverageProps {
  onNavigate: (path: string) => void;
}

export const Coverage: React.FC<CoverageProps> = ({ onNavigate }) => {
  const { t, isRtl, language } = useLanguage();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <div className="min-h-screen bg-white dark:bg-[#0C0C0C] text-neutral-900 dark:text-white pt-32 pb-24 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <ScrollReveal direction="up">
          <div className="max-w-3xl mb-12">
            <span className="text-xs font-mono text-[#FF0000] uppercase tracking-wider font-bold">
              RÉSEAU LOGISTIQUE NATIONAL
            </span>
            <h1 className="text-3xl sm:text-5xl font-black text-neutral-950 dark:text-white tracking-tight mt-1">
              {t.coverage.title}
            </h1>
            <p className="text-base sm:text-lg text-neutral-600 dark:text-neutral-300 mt-3 leading-relaxed">
              {t.coverage.subtitle}. {language === 'ar'
                ? 'استكشف شبكة مراكز ومكاتب دروفا إكسبرس التفاعلية عبر 58 ولاية وخريطة Google Maps الحية.'
                : 'Consultez en toute transparence la liste officielle des wilayas desservies, des agences ouvertes et des modes de distribution disponibles.'}
            </p>

            <div className="mt-4 p-3.5 bg-neutral-100 dark:bg-[#161616] border border-neutral-200 dark:border-white/10 rounded-xl flex items-start gap-3">
              <ShieldAlert className="w-4 h-4 text-[#FF0000] shrink-0 mt-0.5" />
              <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                {t.coverage.notice}
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* Interactive Map Component (Vector Map + Google Maps) */}
        <ScrollReveal direction="up" delay={50} className="mb-14">
          <AlgeriaCoverageMap />
        </ScrollReveal>

        {/* Shipping Tariff Calculator */}
        <ScrollReveal direction="up" delay={100} className="mb-14">
          <ShippingCalculator onSelectAction={() => onNavigate('/become-a-partner')} />
        </ScrollReveal>

        {/* Agency / Stop-Desk Directory */}
        <ScrollReveal direction="up" delay={150} className="mb-16">
          <AgencyLocator />
        </ScrollReveal>

        {/* Coverage Commitment Pillars */}
        <ScrollReveal direction="up" delay={200}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            <div className="bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-6 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-neutral-200 dark:bg-[#222222] text-[#FF0000] flex items-center justify-center mb-4">
                <Truck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white mb-1.5">Livraison à Domicile</h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Distribution directe à l’adresse indiquée par le client dans les chefs-lieux et communes rattachées avec prise de rendez-vous téléphonique.
              </p>
            </div>

            <div className="bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-6 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-neutral-200 dark:bg-[#222222] text-[#FF0000] flex items-center justify-center mb-4">
                <Building className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white mb-1.5">Retrait en Agence (Stop-Desk)</h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Le client retire son colis en agence DROVA aux horaires d'ouverture à son rythme, pratique et économique (-200 DZD).
              </p>
            </div>

            <div className="bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-6 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-neutral-200 dark:bg-[#222222] text-[#FF0000] flex items-center justify-center mb-4">
                <MapPin className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white mb-1.5">Liaisons Hubs Quotidiennes</h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Navettes nocturnes inter-wilayas assurant un acheminement direct et rapide entre Alger, Oran, Constantine, Sétif, et le Sud.
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* CTA Banner */}
        <ScrollReveal direction="up" delay={250}>
          <div className="bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-3xl p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md">
            <div>
              <h3 className="text-xl font-bold text-neutral-950 dark:text-white">
                Vous souhaitez expédier vers l'une de ces wilayas ?
              </h3>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                Démarrez vos expéditions sous 24h avec ramassage gratuit à votre local ou entrepôt.
              </p>
            </div>
            <button
              onClick={() => onNavigate('/become-a-partner')}
              className="px-6 py-3.5 bg-[#FF0000] hover:bg-[#e00000] active:scale-[0.98] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer shrink-0"
            >
              <span>{t.nav.becomePartner}</span>
              <ArrowIcon className="w-4 h-4" />
            </button>
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
};
