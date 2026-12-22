import React from 'react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { BrandLogo } from '../components/common/BrandLogo.tsx';
import { ScrollReveal } from '../components/common/ScrollReveal.tsx';
import { ShieldCheck, Truck, Cpu, MapPin, Target, Sparkles, ArrowRight, ArrowLeft } from 'lucide-react';

interface AboutProps {
  onNavigate: (path: string) => void;
}

export const About: React.FC<AboutProps> = ({ onNavigate }) => {
  const { t, isRtl } = useLanguage();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <div className="min-h-screen bg-white dark:bg-[#0C0C0C] text-neutral-900 dark:text-white pt-32 pb-24 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <ScrollReveal direction="up">
          <div className="max-w-3xl mb-16">
            <span className="text-xs font-mono text-[#FF0000] uppercase tracking-wider font-bold">
              IDENTITÉ & VISION
            </span>
            <h1 className="text-3xl sm:text-5xl font-black text-neutral-950 dark:text-white tracking-tight mt-1">
              {t.about.title}
            </h1>
            <p className="text-base sm:text-lg text-neutral-600 dark:text-neutral-300 mt-3 leading-relaxed">
              {t.about.lead}
            </p>
          </div>
        </ScrollReveal>

        {/* Brand Manifesto Card */}
        <ScrollReveal direction="up" delay={50}>
          <div className="bg-neutral-50 dark:bg-gradient-to-br dark:from-[#181818] dark:via-[#141414] dark:to-[#161616] border border-neutral-200 dark:border-white/10 rounded-3xl p-8 sm:p-12 mb-20 shadow-xl relative overflow-hidden">
            <div className="max-w-2xl relative z-10 space-y-4">
              <span className="text-xs font-mono text-[#FF0000] uppercase tracking-wider font-bold">
                {t.about.manifestoTitle}
              </span>
              <div className="text-2xl sm:text-4xl font-mono font-black text-neutral-950 dark:text-white tracking-wider">
                "NOTHING IS FAR AWAY"
              </div>
              <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed pt-2">
                {t.about.manifestoText}
              </p>
              <div className="pt-2 text-xs font-mono text-neutral-500">
                DROVA EXPRESS • ALGERIA LOGISTICS
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* 3 Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
          <ScrollReveal direction="up" delay={50}>
            <div className="h-full bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-7 hover:border-[#FF0000]/60 transition-colors shadow-xs">
              <div className="w-12 h-12 rounded-xl bg-neutral-200 dark:bg-[#222222] text-[#FF0000] flex items-center justify-center mb-5">
                <MapPin className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-neutral-950 dark:text-white mb-2">{t.about.pillar1Title}</h3>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                {t.about.pillar1Desc}
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="up" delay={100}>
            <div className="h-full bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-7 hover:border-[#FF0000]/60 transition-colors shadow-xs">
              <div className="w-12 h-12 rounded-xl bg-neutral-200 dark:bg-[#222222] text-[#FF0000] flex items-center justify-center mb-5">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-neutral-950 dark:text-white mb-2">{t.about.pillar2Title}</h3>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                {t.about.pillar2Desc}
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="up" delay={150}>
            <div className="h-full bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-7 hover:border-[#FF0000]/60 transition-colors shadow-xs">
              <div className="w-12 h-12 rounded-xl bg-neutral-200 dark:bg-[#222222] text-[#FF0000] flex items-center justify-center mb-5">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-neutral-950 dark:text-white mb-2">{t.about.pillar3Title}</h3>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                {t.about.pillar3Desc}
              </p>
            </div>
          </ScrollReveal>
        </div>

        {/* Corporate Commitment Banner */}
        <ScrollReveal direction="up" delay={200}>
          <div className="bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
            <div className="max-w-xl">
              <span className="text-xs font-mono text-[#FF0000] uppercase tracking-wider font-bold">
                COLLABORATION PROFESSIONNELLE
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-neutral-950 dark:text-white tracking-tight mt-1">
                Construisons ensemble l'avenir de la logistique en Algérie
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 mt-2 leading-relaxed">
                Rejoignez nos marchands partenaires ou contactez nos équipes pour toute demande institutionnelle ou commerciale.
              </p>
            </div>
            <div className="flex flex-wrap gap-4 shrink-0">
              <button
                onClick={() => onNavigate('/become-a-partner')}
                className="px-6 py-3.5 bg-[#FF0000] hover:bg-[#e00000] active:scale-[0.98] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer"
              >
                <span>{t.nav.becomePartner}</span>
                <ArrowIcon className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate('/contact')}
                className="px-6 py-3.5 bg-neutral-200 hover:bg-neutral-300 dark:bg-[#222222] dark:hover:bg-[#2c2c2c] text-neutral-900 dark:text-white font-semibold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer"
              >
                {t.nav.contact}
              </button>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
};
