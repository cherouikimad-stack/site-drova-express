import React from 'react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { ShieldCheck, FileCheck, AlertTriangle } from 'lucide-react';

export const Terms: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#0C0C0C] text-white pt-32 pb-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <span className="text-xs font-mono text-[#FF0000] uppercase tracking-wider">
            CONDITIONS GÉNÉRALES
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight mt-1">
            Conditions Générales d’Utilisation
          </h1>
          <p className="text-xs font-mono text-neutral-400 mt-2">
            DROVA Express · Version 2026
          </p>
        </div>

        <div className="bg-[#141414] border border-white/10 rounded-2xl p-6 sm:p-10 space-y-8 text-neutral-300 text-xs sm:text-sm leading-relaxed shadow-2xl">
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-[#FF0000]" />
              <span>1. Objet du service</span>
            </h2>
            <p>
              Le présent site web a pour objet de présenter les activités et solutions de transport express et logistique opérées par DROVA Express en République Algérienne Démocratique et Populaire, de permettre aux commerçants et entreprises de soumettre une demande de compte marchand, et de fournir aux destinataires un point de suivi d'expédition.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#FF0000]" />
              <span>2. Engagements des marchands expéditeurs</span>
            </h2>
            <p>
              Tout commerçant soumettant une demande d'inscription s'engage à fournir des informations véridiques relatives à son identité, son numéro de téléphone actif et la nature des produits confiés à l'expédition. Les marchandises prohibées, dangereuses ou non conformes aux lois algériennes sont strictement exclues de notre réseau logistique.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-[#FF0000]" />
              <span>3. Exactitude des informations et couverture</span>
            </h2>
            <p>
              Les données de couverture des wilayas et d'agences publiées sur le site reflètent l'état de déploiement effectif de notre réseau. DROVA Express met régulièrement à jour ces informations pour garantir leur exactitude.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
