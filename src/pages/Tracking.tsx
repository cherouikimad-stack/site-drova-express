import React from 'react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { TrackingWidget } from '../components/common/TrackingWidget.tsx';
import { ScrollReveal } from '../components/common/ScrollReveal.tsx';
import { Package, ShieldAlert, Clock, Phone, MapPin } from 'lucide-react';

interface TrackingProps {
  onNavigate: (path: string) => void;
}

export const Tracking: React.FC<TrackingProps> = ({ onNavigate }) => {
  const { t, language } = useLanguage();

  const initialCode = React.useMemo(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('code') || '';
    } catch {
      return '';
    }
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-[#0C0C0C] text-neutral-900 dark:text-white pt-32 pb-24 transition-colors font-cairo">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <ScrollReveal direction="up">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-mono text-[#FF0000] uppercase tracking-wider font-bold">
              SUIVEZ EN LIGNE VOS COLIS
            </span>
            <h1 className="text-3xl sm:text-5xl font-black text-neutral-950 dark:text-white tracking-tight mt-1">
              {language === 'ar' ? 'تتبع شحنتك أونلاين' : 'Suivez en Ligne Vos Colis'}
            </h1>
            <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 mt-2">
              {language === 'ar'
                ? 'أدخل رقم الشحنة لمعرفة موقع طردك وحالة التوصيل الحالية مباشرة'
                : 'Entrez votre numéro de bordereau pour connaître la position exacte de votre envoi'}
            </p>
          </div>
        </ScrollReveal>

        {/* Tracking Widget */}
        <ScrollReveal direction="up" delay={50} className="mb-14">
          <TrackingWidget initialCode={initialCode} />
        </ScrollReveal>

        {/* Status Guide */}
        <ScrollReveal direction="up" delay={100}>
          <div className="bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-6 sm:p-8 mb-12 shadow-xs">
            <h3 className="text-base font-bold text-neutral-950 dark:text-white mb-4 flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#FF0000]" />
              <span>Comprendre les étapes de votre colis</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 bg-white dark:bg-[#181818] rounded-xl border border-neutral-200 dark:border-white/5">
                <span className="font-bold text-neutral-900 dark:text-white block mb-1">01. Enregistré / Ramassé</span>
                <p className="text-neutral-600 dark:text-neutral-400">
                  Le marchand a préparé le colis et nos équipes ont effectué la collecte avec scan initial.
                </p>
              </div>

              <div className="p-3.5 bg-white dark:bg-[#181818] rounded-xl border border-neutral-200 dark:border-white/5">
                <span className="font-bold text-neutral-900 dark:text-white block mb-1">02. Au Hub National de Tri</span>
                <p className="text-neutral-600 dark:text-neutral-400">
                  Le colis est trié et pesé au centre logistique avant son départ par liaison routière.
                </p>
              </div>

              <div className="p-3.5 bg-white dark:bg-[#181818] rounded-xl border border-neutral-200 dark:border-white/5">
                <span className="font-bold text-neutral-900 dark:text-white block mb-1">03. En transit inter-wilayas</span>
                <p className="text-neutral-600 dark:text-neutral-400">
                  Le colis voyage de nuit vers la wilaya de destination sur les axes nationaux sécurisés.
                </p>
              </div>

              <div className="p-3.5 bg-white dark:bg-[#181818] rounded-xl border border-neutral-200 dark:border-white/5">
                <span className="font-bold text-neutral-900 dark:text-white block mb-1">04. En livraison / En agence</span>
                <p className="text-neutral-600 dark:text-neutral-400">
                  Le livreur prend contact avec le destinataire pour la remise en main propre contre encaissement.
                </p>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Support Callout */}
        <ScrollReveal direction="up" delay={150}>
          <div className="p-6 bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-600 dark:text-neutral-400 shadow-xs">
            <div className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-[#FF0000]" />
              <span>Une question sur votre livraison ? Notre service client est joignable du Samedi au Jeudi.</span>
            </div>
            <button
              onClick={() => onNavigate('/contact')}
              className="px-4 py-2 bg-neutral-200 hover:bg-neutral-300 dark:bg-[#222222] dark:hover:bg-[#2a2a2a] text-neutral-900 dark:text-white rounded-lg transition-colors cursor-pointer shrink-0 font-bold"
            >
              Contact Support
            </button>
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
};
