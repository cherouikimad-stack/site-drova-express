import React from 'react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { useSiteContent } from '../context/SiteContentContext.tsx';
import { ShippingCalculator } from '../components/common/ShippingCalculator.tsx';
import { ScrollReveal } from '../components/common/ScrollReveal.tsx';
import {
  Package,
  Banknote,
  Truck,
  FileText,
  Clock,
  Layers,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Headphones,
  PhoneCall,
  Mail,
  MessageSquare,
} from 'lucide-react';

interface ServicesProps {
  onNavigate: (path: string) => void;
}

export const Services: React.FC<ServicesProps> = ({ onNavigate }) => {
  const { t, isRtl, language } = useLanguage();
  const { settings } = useSiteContent();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const supportPhone = settings.SUPPORT_PHONE || '0564 91 34 40 / 0564 91 34 41 / 0564 91 34 42 / 0564 91 34 43 / 0564 91 34 44';
  const whatsappSupport = settings.WHATSAPP_SUPPORT || '+213 564 91 34 40';
  const reclamationEmail = settings.RECLAMATION_EMAIL || 'reclamation@drovaexpress.com';
  const workingHours = settings.WORKING_HOURS || 'Du Samedi au Jeudi : 08h30 – 17h00';
  const reclamationRegions = [
    {
      id: 'east',
      label: language === 'ar' ? 'الشرق' : 'Est',
      sub: language === 'ar' ? 'Est' : 'الشرق',
      phone: settings.RECLAMATION_PHONE_EAST || '0564 91 34 38',
    },
    {
      id: 'center-south',
      label: language === 'ar' ? 'الوسط والجنوب' : 'Centre & Sud',
      sub: language === 'ar' ? 'Centre & Sud' : 'الوسط والجنوب',
      phone: settings.RECLAMATION_PHONE_CENTER_SOUTH || '0564 91 34 41',
    },
    {
      id: 'west',
      label: language === 'ar' ? 'الغرب' : 'Ouest',
      sub: language === 'ar' ? 'Ouest' : 'الغرب',
      phone: settings.RECLAMATION_PHONE_WEST || '0564 91 34 43',
    },
  ];

  const servicesList = [
    {
      id: 'ecommerce',
      num: '01',
      badge: 'B2C · E-COMMERCE',
      title: t.services.ecommerceTitle,
      description: t.services.ecommerceDesc,
      icon: Package,
      features: [
        'Livraison à domicile dans les wilayas actives',
        'Option Stop-Desk (retrait sécurisé en agence)',
        'Appel de confirmation avant présentation du livreur',
        'Gestion automatisée des tentatives et reprogrammations',
      ],
    },
    {
      id: 'cod',
      num: '02',
      badge: 'FINANCIAL · ENCAISSEMENT',
      title: t.services.codTitle,
      description: t.services.codDesc,
      icon: Banknote,
      features: [
        'Encaissement en espèces auprès de l’acheteur',
        'Relevé comptable détaillé et transparent pour chaque colis',
        'Reversements réguliers sans retard de trésorerie',
        'Assurance intégrée sur les fonds collectés',
      ],
    },
    {
      id: 'b2b',
      num: '03',
      badge: 'B2B · FRET & NÉGOCE',
      title: t.services.b2bTitle,
      description: t.services.b2bDesc,
      icon: Truck,
      features: [
        'Acheminement entre sièges, usines et dépôts',
        'Colis volumineux et expéditions multi-pièces',
        'Bordereaux d’émargement et preuve de livraison (POD)',
        'Traitement prioritaire sur les liaisons régionales',
      ],
    },
    {
      id: 'doc',
      num: '04',
      badge: 'COURRIER · EXPRESS',
      title: t.services.docTitle,
      description: t.services.docDesc,
      icon: FileText,
      features: [
        'Pochette scellée et inviolable',
        'Remise exclusive contre signature du destinataire',
        'Délai garanti 24h sur les chefs-lieux principaux',
        'Suivi rigoureux étape par étape',
      ],
    },
    {
      id: 'pickup',
      num: '05',
      badge: 'COLLECTE · LOGISTIQUE',
      title: t.services.pickupTitle,
      description: t.services.pickupDesc,
      icon: Clock,
      features: [
        'Passage quotidien d’un coursier à votre entrepôt',
        'Collecte programmée ou à la demande selon volume',
        'Scan initial immédiat des colis remis',
        'Aucun frais supplémentaire pour les partenaires réguliers',
      ],
    },
    {
      id: 'pro',
      num: '06',
      badge: 'SOLUTIONS SUR MESURE',
      title: t.services.proTitle,
      description: t.services.proDesc,
      icon: Layers,
      features: [
        'Interlocuteur logistique unique et dédié',
        'Intégration technique et flux de données personnalisés',
        'Rapports d’activité et indicateurs de performance',
        'Accompagnement opérationnel pour vos pics de vente',
      ],
    },
    {
      id: 'reclamation',
      num: '07',
      badge: 'Contact Info',
      title: language === 'ar' ? 'مصلحة الشكاوى وخدمة العملاء (Contact Info)' : 'Service Réclamations & Litiges (Contact Info)',
      description: language === 'ar'
        ? 'قسم مخصص لمتابعة الشكاوى، حل النزاعات اللوجستية، الطرود العالقة، وتسوية المستحقات المالية للتجار والمشترين.'
        : 'Cellule dédiée au traitement prioritaire des réclamations colis, retards de livraison, avaries et litiges financiers.',
      icon: Headphones,
      features: [
        `${language === 'ar' ? 'الشكاوى - الشرق' : 'Réclamation Est'}: ${reclamationRegions[0].phone}`,
        `${language === 'ar' ? 'الشكاوى - الوسط والجنوب' : 'Réclamation Centre & Sud'}: ${reclamationRegions[1].phone}`,
        `${language === 'ar' ? 'الشكاوى - الغرب' : 'Réclamation Ouest'}: ${reclamationRegions[2].phone}`,
        `Email officiel: ${reclamationEmail}`,
        `WhatsApp Support & Litiges: ${whatsappSupport}`,
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-[#0C0C0C] text-neutral-900 dark:text-white pt-32 pb-24 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <ScrollReveal direction="up">
          <div className="max-w-3xl mb-16">
            <span className="text-xs font-mono text-[#FF0000] uppercase tracking-wider font-bold">
              SOLUTIONS DE TRANSPORT & LOGISTIQUE
            </span>
            <h1 className="text-3xl sm:text-5xl font-black text-neutral-950 dark:text-white tracking-tight mt-1">
              {t.services.title}
            </h1>
            <p className="text-base sm:text-lg text-neutral-600 dark:text-neutral-300 mt-3 leading-relaxed">
              {t.services.subtitle}. Des prestations fiables, adaptées aux réalités du marché algérien, pour connecter les commerçants à leurs clients finaux.
            </p>
          </div>
        </ScrollReveal>

        {/* Detailed Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
          {servicesList.map((svc, idx) => {
            const Icon = svc.icon;
            return (
              <ScrollReveal key={svc.id} direction="up" delay={idx * 50}>
                <div className="h-full bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-7 flex flex-col justify-between hover:border-[#FF0000]/60 transition-all group shadow-xs">
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <div className="w-12 h-12 rounded-xl bg-neutral-200 dark:bg-[#222222] group-hover:bg-[#FF0000] group-hover:text-white transition-colors flex items-center justify-center text-neutral-900 dark:text-white">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="font-mono text-xs font-bold text-neutral-500">
                        {svc.num}
                      </span>
                    </div>

                    <span className="text-[11px] font-mono text-[#FF0000] tracking-wider block mb-1 font-bold">
                      {svc.badge}
                    </span>
                    <h3 className="text-lg font-bold text-neutral-950 dark:text-white mb-2">{svc.title}</h3>
                    <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed mb-6">
                      {svc.description}
                    </p>

                    <div className="space-y-2.5 pt-4 border-t border-neutral-200 dark:border-white/5">
                      {svc.features.map((feat, fIdx) => (
                        <div key={fIdx} className="flex items-start gap-2.5 text-xs text-neutral-700 dark:text-neutral-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#FF0000] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-6 mt-6 border-t border-neutral-200 dark:border-white/5 flex items-center justify-between text-xs font-mono text-neutral-500">
                    <span>DISPONIBILITÉ</span>
                    <span className="text-[#FF0000] font-bold">IMMÉDIATE</span>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>

        {/* DEDICATED CLAIMS & SUPPORT BANNER (Contact Info) */}
        <ScrollReveal direction="up" className="mb-20">
          <div className="bg-neutral-50 dark:bg-[#151515] border-2 border-[#FF0000]/30 rounded-3xl p-8 sm:p-10 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-[#FF0000]/5 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 relative z-10">
              <div className="max-w-2xl space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#FF0000]/10 border border-[#FF0000]/30 text-[#FF0000] text-xs font-mono font-bold uppercase rounded-full">
                  <Headphones className="w-3.5 h-3.5" />
                  <span>Contact Info</span>
                </div>
                
                <h2 className="text-2xl sm:text-3xl font-black text-neutral-950 dark:text-white">
                  {language === 'ar'
                    ? 'مصلحة الشكاوى وتسوية النزاعات (Contact Info)'
                    : 'Service Réclamations & Support Client (Contact Info)'}
                </h2>
                <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  {language === 'ar'
                    ? 'هل لديك طرد متأخر، استفسار حول تحصيل مالي، أو ترغب في تقديم شكوى؟ فريق خدمة العملاء جاهز للاستماع إليك وحل أي انشغال خلال 24 ساعة.'
                    : 'Un litige sur un colis, un retard de livraison ou une question relative à vos encaissements COD ? Notre équipe réclamations vous répond en priorité.'}
                </p>

                {/* Regional Reclamation Lines: East / Center & South / West */}
                <div className="pt-4 space-y-2.5">
                  <div className="text-[11px] font-bold uppercase font-mono text-[#FF0000] flex items-center gap-1.5">
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>
                      {language === 'ar'
                        ? 'أرقام مصلحة الشكاوى حسب الجهة (Service Réclamation)'
                        : 'Lignes Réclamations par Région'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {reclamationRegions.map((reg) => (
                      <a
                        key={reg.id}
                        href={`tel:${reg.phone.replace(/[^\d+]/g, '')}`}
                        className="p-3.5 bg-white dark:bg-[#1E1E1E] border border-neutral-200 dark:border-white/10 hover:border-[#FF0000]/60 rounded-xl transition-colors block group"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-bold text-neutral-900 dark:text-white group-hover:text-[#FF0000] transition-colors">
                            {reg.label}
                          </span>
                          <span className="text-[10px] font-mono text-neutral-400">
                            {reg.sub}
                          </span>
                        </div>
                        <div dir="ltr" className="text-sm font-mono font-black text-[#FF0000] tracking-wide">
                          {reg.phone}
                        </div>
                      </a>
                    ))}
                  </div>
                </div>

                {/* Direct Contacts Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <div className="p-3 bg-white dark:bg-[#1E1E1E] border border-neutral-200 dark:border-white/10 rounded-xl">
                    <div className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400 mb-1">
                      <PhoneCall className="w-4 h-4 text-[#FF0000]" />
                      <span className="text-[11px] font-bold uppercase font-mono">Standard Support</span>
                    </div>
                    <div dir="ltr" className="text-xs font-mono font-bold text-neutral-900 dark:text-white leading-relaxed">
                      {supportPhone}
                    </div>
                  </div>

                  <div className="p-3 bg-white dark:bg-[#1E1E1E] border border-neutral-200 dark:border-white/10 rounded-xl">
                    <div className="flex items-center gap-2 text-emerald-500 mb-1">
                      <MessageSquare className="w-4 h-4" />
                      <span className="text-[11px] font-bold uppercase font-mono">WhatsApp Support</span>
                    </div>
                    <div dir="ltr" className="text-xs font-mono font-bold text-neutral-900 dark:text-white">
                      {whatsappSupport}
                    </div>
                  </div>

                  <div className="p-3 bg-white dark:bg-[#1E1E1E] border border-neutral-200 dark:border-white/10 rounded-xl">
                    <div className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400 mb-1">
                      <Mail className="w-4 h-4" />
                      <span className="text-[11px] font-bold uppercase font-mono">Email Officiel</span>
                    </div>
                    <div className="text-xs font-mono font-bold text-neutral-900 dark:text-white truncate">
                      {reclamationEmail}
                    </div>
                  </div>
                </div>
              </div>

              <div className="shrink-0 flex flex-col gap-3">
                <button
                  onClick={() => onNavigate('/contact')}
                  className="px-8 py-4 bg-[#FF0000] hover:bg-[#e00000] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-xl shadow-red-500/20 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>{language === 'ar' ? 'إرسال شكوى أو استفسار' : 'Déposer une réclamation'}</span>
                </button>
                <div className="text-center text-[11px] text-neutral-500 font-mono">
                  {workingHours}
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Shipping Calculator Section */}
        <ScrollReveal direction="up" className="mb-20">
          <ShippingCalculator onSelectAction={() => onNavigate('/become-a-partner')} />
        </ScrollReveal>

        {/* Operational Commitment Box */}
        <ScrollReveal direction="up">
          <div className="bg-neutral-50 dark:bg-gradient-to-r dark:from-[#181818] dark:to-[#121212] border border-neutral-200 dark:border-white/10 rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
            <div className="max-w-xl">
              <span className="text-xs font-mono text-[#FF0000] uppercase tracking-wider font-bold">
                ENGAGEMENT OPÉRATIONNEL
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-neutral-950 dark:text-white tracking-tight mt-1">
                Besoin d'un accompagnement personnalisé pour vos volumes ?
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 mt-2 leading-relaxed">
                Nos conseillers commerciaux évaluent vos flux d'expéditions et mettent en place une solution logistique clé en main.
              </p>
            </div>
            <button
              onClick={() => onNavigate('/become-a-partner')}
              className="px-8 py-4 bg-[#FF0000] hover:bg-[#e00000] active:scale-[0.98] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-xl shadow-red-500/20 flex items-center gap-2 cursor-pointer shrink-0"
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
