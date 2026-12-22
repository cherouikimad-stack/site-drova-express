import React from 'react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { ShieldCheck, Lock, EyeOff, FileText } from 'lucide-react';

export const PrivacyPolicy: React.FC = () => {
  const { isRtl } = useLanguage();

  return (
    <div className="min-h-screen bg-[#0C0C0C] text-white pt-32 pb-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <span className="text-xs font-mono text-[#FF0000] uppercase tracking-wider">
            DOCUMENT OFFICIEL & CONFIDENTIALITÉ
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight mt-1">
            Politique de Confidentialité
          </h1>
          <p className="text-xs font-mono text-neutral-400 mt-2">
            DROVA Express · Dernière mise à jour : Novembre 2026
          </p>
        </div>

        <div className="bg-[#141414] border border-white/10 rounded-2xl p-6 sm:p-10 space-y-8 text-neutral-300 text-xs sm:text-sm leading-relaxed shadow-2xl">
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#FF0000]" />
              <span>1. Engagement de protection des données</span>
            </h2>
            <p>
              DROVA Express s'engage fermement à respecter et protéger la vie privée de l'ensemble de ses utilisateurs, commerçants partenaires, destinataires de colis et visiteurs du site officiel (drovaexpress.com). Les informations transmises lors des inscriptions marchands ou des demandes de contact sont traitées avec la plus stricte confidentialité et conformément aux normes de sécurité en vigueur.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <Lock className="w-5 h-5 text-[#FF0000]" />
              <span>2. Données collectées et finalité</span>
            </h2>
            <p>
              Dans le cadre de nos activités de transport et de mise en relation commerciale, nous collectons uniquement les données strictement nécessaires :
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-neutral-400">
              <li>Identité et raison sociale du commerce ou de l'entreprise (Nom, contact).</li>
              <li>Coordonnées de communication (Numéro de téléphone algérien, WhatsApp, email professionnel).</li>
              <li>Localisation géographique d'expédition et de livraison (Wilaya, commune).</li>
              <li>Profil logistique estimatif (Nombre de colis par jour, catégorie de produits).</li>
            </ul>
            <p className="pt-1">
              Ces données sont utilisées exclusivement pour l'évaluation des demandes de partenariat, l'ouverture des comptes expéditeurs, la gestion opérationnelle des expéditions et la prise de contact direct avec les commerçants.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <EyeOff className="w-5 h-5 text-[#FF0000]" />
              <span>3. Non-divulgation et stricte indépendance</span>
            </h2>
            <p>
              Aucune donnée collectée sur le site public ne fait l'objet de revente, de cession commerciale ou de publication publique. Les répertoires de candidatures marchands et les messages soumis sur ce site sont hébergés dans une base de données autonome, sécurisée et réservée au personnel habilité de DROVA Express.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#FF0000]" />
              <span>4. Droits des utilisateurs</span>
            </h2>
            <p>
              Conformément à la réglementation, tout commerçant ou utilisateur dispose d'un droit d'accès, de rectification ou de suppression des informations le concernant. Pour exercer ce droit ou pour toute question relative au traitement de vos données, vous pouvez nous écrire directement à : <strong className="text-white font-mono">privacy@drovaexpress.com</strong> ou contacter notre service client.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
