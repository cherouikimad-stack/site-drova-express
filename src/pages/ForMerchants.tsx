import React from 'react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { ScrollReveal } from '../components/common/ScrollReveal.tsx';
import {
  Banknote,
  RotateCcw,
  CheckCircle2,
  TrendingUp,
  ShieldCheck,
  Truck,
  ArrowRight,
  ArrowLeft,
  ChevronDown,
} from 'lucide-react';

interface ForMerchantsProps {
  onNavigate: (path: string) => void;
}

export const ForMerchants: React.FC<ForMerchantsProps> = ({ onNavigate }) => {
  const { t, isRtl } = useLanguage();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const merchantSteps = [
    {
      num: '01',
      title: 'Inscription et création de la demande',
      desc: 'Soumettez votre demande en quelques minutes. Un chargé de clientèle active votre compte expéditeur et configure vos préférences de ramassage.',
    },
    {
      num: '02',
      title: 'Préparation et étiquetage de vos colis',
      desc: 'Emballez vos produits et apposez les étiquettes avec code-barres DROVA. Notre format standardisé assure une lecture optique rapide lors du tri.',
    },
    {
      num: '03',
      title: 'Prise en charge et acheminement national',
      desc: 'Nos agents de collecte ramassent vos colis directement à votre adresse. Les envois sont acheminés la nuit même vers les dépôts régionaux.',
    },
    {
      num: '04',
      title: 'Suivi et confirmation de livraison',
      desc: 'Nos livreurs contactent l’acheteur pour confirmer la disponibilité. Vous suivez en direct le passage du statut « En livraison » à « Livré ».',
    },
    {
      num: '05',
      title: 'Reversement des fonds (COD)',
      desc: 'Les montants perçus en liquide sont sécurisés et reversés périodiquement sur votre compte avec un bordereau récapitulatif complet.',
    },
  ];

  const faqs = [
    {
      q: 'À quelle fréquence les versements COD sont-ils effectués ?',
      a: 'Les versements sont effectués selon un calendrier régulier convenu lors de l’ouverture du compte (quotidien, hebdomadaire ou bi-hebdomadaire) par virement ou versement direct.',
    },
    {
      q: 'Comment sont traités les colis non livrés ou refusés ?',
      a: 'Chaque tentative infructueuse fait l’objet d’un appel de relance. En cas de refus définitif ou d’injoignabilité prolongée, le colis est rapatrié dans les meilleurs délais avec une traçabilité intégrale.',
    },
    {
      q: 'Y a-t-il un nombre minimum de colis exigé par jour ?',
      a: 'DROVA Express accompagne aussi bien les e-commerçants débutants que les grands distributeurs. Nous adaptons la fréquence de ramassage à votre volume réel.',
    },
    {
      q: 'Comment s’effectue le suivi de mes expéditions ?',
      a: 'Chaque colis dispose d’un numéro de suivi unique consultable directement sur notre site web et communicable à vos clients.',
    },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-[#0C0C0C] text-neutral-900 dark:text-white pt-32 pb-24 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <ScrollReveal direction="up">
          <div className="max-w-3xl mb-16">
            <span className="text-xs font-mono text-[#FF0000] uppercase tracking-wider font-bold">
              PARTENARIAT E-COMMERCE & ENTREPRISES
            </span>
            <h1 className="text-3xl sm:text-5xl font-black text-neutral-950 dark:text-white tracking-tight mt-1 leading-tight">
              {t.merchants.headline}
            </h1>
            <p className="text-base sm:text-lg text-neutral-600 dark:text-neutral-300 mt-3 leading-relaxed">
              {t.merchants.subheadline} Débarrassez-vous des tracas logistiques et bénéficiez d'une infrastructure conçue pour augmenter votre taux de livraison effectif.
            </p>
            <div className="pt-6">
              <button
                onClick={() => onNavigate('/become-a-partner')}
                className="px-8 py-3.5 bg-[#FF0000] hover:bg-[#e00000] active:scale-[0.98] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-xl shadow-red-500/20 flex items-center gap-2 cursor-pointer"
              >
                <span>{t.merchants.cta}</span>
                <ArrowIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </ScrollReveal>

        {/* 3 Core Value Cards */}
        <ScrollReveal direction="up" delay={50}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
            <div className="bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-6 shadow-xs">
              <div className="w-12 h-12 rounded-xl bg-neutral-200 dark:bg-[#222222] text-[#FF0000] flex items-center justify-center mb-4">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-neutral-950 dark:text-white mb-2">Taux de livraison optimisé</h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Prise de contact rigoureuse avec vos clients avant la livraison afin de réduire au maximum le taux de retour et les déplacements inutiles.
              </p>
            </div>

            <div className="bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-6 shadow-xs">
              <div className="w-12 h-12 rounded-xl bg-neutral-200 dark:bg-[#222222] text-[#FF0000] flex items-center justify-center mb-4">
                <Banknote className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-neutral-950 dark:text-white mb-2">Règlements COD transparents</h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Votre argent est entre de bonnes mains. Suivi comptable au centime près et respect strict du calendrier de reversement convenu.
              </p>
            </div>

            <div className="bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-6 shadow-xs">
              <div className="w-12 h-12 rounded-xl bg-neutral-200 dark:bg-[#222222] text-[#FF0000] flex items-center justify-center mb-4">
                <RotateCcw className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-neutral-950 dark:text-white mb-2">Gestion soignée des retours</h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Vos marchandises non livrées sont protégées et vous sont retournées intactes avec un état récapitulatif clair.
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* 5-Step Process Timeline */}
        <ScrollReveal direction="up" delay={100} className="mb-24">
          <div className="text-center max-w-xl mx-auto mb-14">
            <span className="text-xs font-mono text-[#FF0000] uppercase tracking-wider font-bold">
              PARCOURS MARCHAND
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 dark:text-white mt-1">
              Comment fonctionne le partenariat ?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {merchantSteps.map((step) => (
              <div
                key={step.num}
                className="bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-5 flex flex-col justify-between shadow-xs"
              >
                <div>
                  <div className="font-mono text-2xl font-black text-[#FF0000] mb-3">
                    {step.num}
                  </div>
                  <h4 className="text-sm font-bold text-neutral-950 dark:text-white mb-2">{step.title}</h4>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </ScrollReveal>

        {/* Merchant FAQs */}
        <ScrollReveal direction="up" delay={150} className="max-w-3xl mx-auto mb-20">
          <div className="text-center mb-10">
            <span className="text-xs font-mono text-[#FF0000] uppercase tracking-wider font-bold">
              QUESTIONS FRÉQUENTES
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 dark:text-white mt-1">
              Foire Aux Questions des E-Commerçants
            </h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div key={idx} className="bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-5 shadow-xs">
                <h4 className="text-sm font-bold text-neutral-950 dark:text-white mb-2 flex items-start gap-2">
                  <span className="text-[#FF0000] font-mono font-bold">Q.</span>
                  <span>{faq.q}</span>
                </h4>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed pl-5">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </ScrollReveal>

        {/* CTA Bar */}
        <ScrollReveal direction="up" delay={200}>
          <div className="bg-neutral-50 dark:bg-[#181818] border border-neutral-200 dark:border-white/15 rounded-3xl p-8 sm:p-12 text-center max-w-3xl mx-auto shadow-xl">
            <h3 className="text-2xl sm:text-3xl font-black text-neutral-950 dark:text-white mb-3">
              Rejoignez DROVA Express dès aujourd'hui
            </h3>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 max-w-md mx-auto mb-6">
              Démarrez avec une solution de livraison conçue pour soutenir la réputation et la rentabilité de votre entreprise.
            </p>
            <button
              onClick={() => onNavigate('/become-a-partner')}
              className="px-8 py-3.5 bg-[#FF0000] hover:bg-[#e00000] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-xl shadow-red-500/20 cursor-pointer"
            >
              {t.merchants.cta}
            </button>
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
};
