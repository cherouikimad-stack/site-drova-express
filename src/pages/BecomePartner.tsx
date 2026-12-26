import React, { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { ALGERIA_WILAYAS } from '../config/coverage.ts';
import { validateMerchantApplication, MerchantFormInput } from '../utils/validation.ts';
import { postJsonWithRetry, getFormSubmitErrorMessage } from '../utils/api.ts';
import { ScrollReveal } from '../components/common/ScrollReveal.tsx';
import { CheckCircle2, AlertCircle, ArrowLeft, ArrowRight, ShieldCheck, HelpCircle } from 'lucide-react';

interface BecomePartnerProps {
  onNavigate: (path: string) => void;
}

export const BecomePartner: React.FC<BecomePartnerProps> = ({ onNavigate }) => {
  const { t, isRtl, language } = useLanguage();

  const [formData, setFormData] = useState<MerchantFormInput>({
    storeName: '',
    contactPerson: '',
    phone: '',
    whatsapp: '',
    wilaya: '16 - Alger',
    commune: '',
    businessType: 'E-commerce (Boutique en ligne)',
    productCategory: 'Vêtements & Mode',
    estimatedDailyParcels: 10,
    currentDeliveryCompany: '',
    facebookUrl: '',
    instagramUrl: '',
    websiteUrl: '',
    notes: '',
    privacyAccepted: true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    if (errors[name]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  const normalizeOptionalUrl = (raw?: string): string => {
    const trimmed = (raw || '').trim();
    if (!trimmed) return '';
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const payload: MerchantFormInput = {
      ...formData,
      facebookUrl: normalizeOptionalUrl(formData.facebookUrl),
      instagramUrl: normalizeOptionalUrl(formData.instagramUrl),
      websiteUrl: normalizeOptionalUrl(formData.websiteUrl),
      estimatedDailyParcels: Number(formData.estimatedDailyParcels),
    };

    const validation = validateMerchantApplication(payload);
    if (!validation.isValid) {
      setErrors(validation.errors);
      window.scrollTo({ top: 300, behavior: 'smooth' });
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await postJsonWithRetry('/api/merchant-applications', payload);

      if (!result.ok) {
        if (result.data?.errors) {
          setErrors(result.data.errors);
        } else {
          setServerError(getFormSubmitErrorMessage(result, language));
        }
        window.scrollTo({ top: 200, behavior: 'smooth' });
        return;
      }

      setIsSuccess(true);
      window.scrollTo({ top: 150, behavior: 'smooth' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#0C0C0C] text-neutral-900 dark:text-white pt-32 pb-24 transition-colors">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <ScrollReveal direction="up">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-mono text-[#FF0000] uppercase tracking-wider font-bold">
              INSCRIPTION COMMERÇANT & E-COMMERCE
            </span>
            <h1 className="text-3xl sm:text-5xl font-black text-neutral-950 dark:text-white tracking-tight mt-1">
              {t.partnerForm.title}
            </h1>
            <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 mt-2">
              {t.partnerForm.subtitle}
            </p>
          </div>
        </ScrollReveal>

        {isSuccess ? (
          /* Success Screen */
          <div className="bg-neutral-50 dark:bg-[#141414] border border-emerald-500/30 rounded-3xl p-8 sm:p-12 text-center shadow-xl animate-in fade-in zoom-in-95">
            <div className="w-16 h-16 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-neutral-950 dark:text-white mb-2">
              {t.partnerForm.successTitle}
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-300 max-w-lg mx-auto leading-relaxed mb-8">
              {t.partnerForm.successNotice}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => onNavigate('/')}
                className="w-full sm:w-auto px-6 py-3 bg-neutral-200 hover:bg-neutral-300 dark:bg-[#1C1C1C] dark:hover:bg-[#252525] border border-neutral-300 dark:border-white/10 text-neutral-900 dark:text-white font-semibold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer"
              >
                Retour à l'accueil
              </button>
              <button
                onClick={() => onNavigate('/services')}
                className="w-full sm:w-auto px-6 py-3 bg-[#FF0000] hover:bg-[#e00000] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-md"
              >
                Découvrir nos services
              </button>
            </div>
          </div>
        ) : (
          /* Merchant Registration Form */
          <ScrollReveal direction="up" delay={50}>
            <form
              onSubmit={handleSubmit}
              className="bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-3xl p-6 sm:p-10 shadow-xl space-y-8"
            >
              {serverError && (
                <div className="p-4 bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-200 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-[#FF0000]" />
                  <span>{serverError}</span>
                </div>
              )}

              {/* SECTION 1: Identity & Contacts */}
              <div className="space-y-4">
                <div className="text-xs font-mono text-[#FF0000] uppercase tracking-wider border-b border-neutral-200 dark:border-white/10 pb-2 font-bold">
                  01. Coordonnées de l'entreprise
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                      {t.partnerForm.storeName} *
                    </label>
                    <input
                      type="text"
                      name="storeName"
                      value={formData.storeName}
                      onChange={handleChange}
                      placeholder="Ex: Dar El Qomash, TechDz Store"
                      className={`w-full bg-white dark:bg-[#0A0A0A] border rounded-xl px-3.5 py-2.5 text-xs text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none transition-colors shadow-2xs ${
                        errors.storeName ? 'border-red-500' : 'border-neutral-300 dark:border-white/15 focus:border-[#FF0000]'
                      }`}
                    />
                    {errors.storeName && (
                      <p className="text-[11px] text-red-500 mt-1">{errors.storeName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                      {t.partnerForm.contactPerson} *
                    </label>
                    <input
                      type="text"
                      name="contactPerson"
                      value={formData.contactPerson}
                      onChange={handleChange}
                      placeholder="Nom et prénom du gérant"
                      className={`w-full bg-white dark:bg-[#0A0A0A] border rounded-xl px-3.5 py-2.5 text-xs text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none transition-colors shadow-2xs ${
                        errors.contactPerson ? 'border-red-500' : 'border-neutral-300 dark:border-white/15 focus:border-[#FF0000]'
                      }`}
                    />
                    {errors.contactPerson && (
                      <p className="text-[11px] text-red-500 mt-1">{errors.contactPerson}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                      {t.partnerForm.phone} *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="0550 12 34 56 ou 0661 00 00 00"
                      className={`w-full bg-white dark:bg-[#0A0A0A] border rounded-xl px-3.5 py-2.5 text-xs font-mono text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none transition-colors shadow-2xs ${
                        errors.phone ? 'border-red-500' : 'border-neutral-300 dark:border-white/15 focus:border-[#FF0000]'
                      }`}
                    />
                    {errors.phone && (
                      <p className="text-[11px] text-red-500 mt-1">{errors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                      {t.partnerForm.whatsapp}
                    </label>
                    <input
                      type="tel"
                      name="whatsapp"
                      value={formData.whatsapp}
                      onChange={handleChange}
                      placeholder="0550 12 34 56 (Optionnel)"
                      className={`w-full bg-white dark:bg-[#0A0A0A] border rounded-xl px-3.5 py-2.5 text-xs font-mono text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none transition-colors shadow-2xs ${
                        errors.whatsapp ? 'border-red-500' : 'border-neutral-300 dark:border-white/15 focus:border-[#FF0000]'
                      }`}
                    />
                    {errors.whatsapp && (
                      <p className="text-[11px] text-red-500 mt-1">{errors.whatsapp}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* SECTION 2: Location & Activity */}
              <div className="space-y-4">
                <div className="text-xs font-mono text-[#FF0000] uppercase tracking-wider border-b border-neutral-200 dark:border-white/10 pb-2 font-bold">
                  02. Localisation et profil d'activité
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                      {t.partnerForm.wilaya}
                    </label>
                    <select
                      name="wilaya"
                      value={formData.wilaya}
                      onChange={handleChange}
                      className="w-full bg-white dark:bg-[#0A0A0A] border border-neutral-300 dark:border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-neutral-900 dark:text-white focus:outline-none focus:border-[#FF0000]"
                    >
                      {ALGERIA_WILAYAS.map((w) => (
                        <option key={w.code} value={`${w.code} - ${w.nameFr}`}>
                          {w.code} - {w.nameFr} ({w.nameAr})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                      {t.partnerForm.commune} *
                    </label>
                    <input
                      type="text"
                      name="commune"
                      value={formData.commune}
                      onChange={handleChange}
                      placeholder="Ex: Bab Ezzouar, USTO, Ain Smara"
                      className={`w-full bg-white dark:bg-[#0A0A0A] border rounded-xl px-3.5 py-2.5 text-xs text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none transition-colors shadow-2xs ${
                        errors.commune ? 'border-red-500' : 'border-neutral-300 dark:border-white/15 focus:border-[#FF0000]'
                      }`}
                    />
                    {errors.commune && (
                      <p className="text-[11px] text-red-500 mt-1">{errors.commune}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                      {t.partnerForm.businessType}
                    </label>
                    <select
                      name="businessType"
                      value={formData.businessType}
                      onChange={handleChange}
                      className="w-full bg-white dark:bg-[#0A0A0A] border border-neutral-300 dark:border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-neutral-900 dark:text-white focus:outline-none focus:border-[#FF0000]"
                    >
                      <option value="E-commerce (Boutique en ligne)">Boutique E-commerce en ligne</option>
                      <option value="Commerce de détail (Magasin physique)">Commerce de détail / Magasin</option>
                      <option value="Grossiste / Fournisseur">Grossiste / Distributeur</option>
                      <option value="Fabricant / Atelier artisanal">Fabricant / Atelier</option>
                      <option value="Entreprise de services B2B">Société B2B</option>
                      <option value="Autre">Autre activité</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                      {t.partnerForm.productCategory}
                    </label>
                    <select
                      name="productCategory"
                      value={formData.productCategory}
                      onChange={handleChange}
                      className="w-full bg-white dark:bg-[#0A0A0A] border border-neutral-300 dark:border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-neutral-900 dark:text-white focus:outline-none focus:border-[#FF0000]"
                    >
                      <option value="Vêtements & Mode">Mode, Vêtements & Chaussures</option>
                      <option value="Électronique & High-Tech">Électronique & Téléphonie</option>
                      <option value="Cosmétiques & Beauté">Cosmétiques, Parfums & Soins</option>
                      <option value="Maison & Décoration">Maison, Cuisine & Électroménager</option>
                      <option value="Santé & Parapharmacie">Santé & Compléments alimentaires</option>
                      <option value="Livres & Papeterie">Livres, Fournitures & Jeux</option>
                      <option value="Pièces & Accessoires Auto">Auto-Moto & Bricolage</option>
                      <option value="Alimentation sèche & Terroir">Produits alimentaires secs</option>
                      <option value="Autre catégorie">Autre catégorie</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                      {t.partnerForm.estimatedParcels} *
                    </label>
                    <input
                      type="number"
                      name="estimatedDailyParcels"
                      min="1"
                      max="10000"
                      value={formData.estimatedDailyParcels}
                      onChange={handleChange}
                      className={`w-full bg-white dark:bg-[#0A0A0A] border rounded-xl px-3.5 py-2.5 text-xs font-mono text-neutral-900 dark:text-white focus:outline-none transition-colors shadow-2xs ${
                        errors.estimatedDailyParcels ? 'border-red-500' : 'border-neutral-300 dark:border-white/15 focus:border-[#FF0000]'
                      }`}
                    />
                    {errors.estimatedDailyParcels && (
                      <p className="text-[11px] text-red-500 mt-1">{errors.estimatedDailyParcels}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* SECTION 3: Web Presence & Social Links */}
              <div className="space-y-4">
                <div className="text-xs font-mono text-[#FF0000] uppercase tracking-wider border-b border-neutral-200 dark:border-white/10 pb-2 font-bold">
                  03. Présence en ligne (Optionnel)
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                      {t.partnerForm.facebook}
                    </label>
                    <input
                      type="text"
                      inputMode="url"
                      name="facebookUrl"
                      value={formData.facebookUrl}
                      onChange={handleChange}
                      placeholder="https://facebook.com/..."
                      className={`w-full bg-white dark:bg-[#0A0A0A] border rounded-xl px-3.5 py-2.5 text-xs text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none shadow-2xs ${
                        errors.facebookUrl ? 'border-red-500' : 'border-neutral-300 dark:border-white/15 focus:border-[#FF0000]'
                      }`}
                    />
                    {errors.facebookUrl && (
                      <p className="text-[11px] text-red-500 mt-1">{errors.facebookUrl}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                      {t.partnerForm.instagram}
                    </label>
                    <input
                      type="text"
                      inputMode="url"
                      name="instagramUrl"
                      value={formData.instagramUrl}
                      onChange={handleChange}
                      placeholder="https://instagram.com/..."
                      className={`w-full bg-white dark:bg-[#0A0A0A] border rounded-xl px-3.5 py-2.5 text-xs text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none shadow-2xs ${
                        errors.instagramUrl ? 'border-red-500' : 'border-neutral-300 dark:border-white/15 focus:border-[#FF0000]'
                      }`}
                    />
                    {errors.instagramUrl && (
                      <p className="text-[11px] text-red-500 mt-1">{errors.instagramUrl}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                      {t.partnerForm.website}
                    </label>
                    <input
                      type="text"
                      inputMode="url"
                      name="websiteUrl"
                      value={formData.websiteUrl}
                      onChange={handleChange}
                      placeholder="https://votre-boutique.dz"
                      className={`w-full bg-white dark:bg-[#0A0A0A] border rounded-xl px-3.5 py-2.5 text-xs text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none shadow-2xs ${
                        errors.websiteUrl ? 'border-red-500' : 'border-neutral-300 dark:border-white/15 focus:border-[#FF0000]'
                      }`}
                    />
                    {errors.websiteUrl && (
                      <p className="text-[11px] text-red-500 mt-1">{errors.websiteUrl}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                    {t.partnerForm.notes}
                  </label>
                  <textarea
                    name="notes"
                    rows={3}
                    value={formData.notes}
                    onChange={handleChange}
                    placeholder="Horaires de ramassage souhaités, fragilité des colis, etc."
                    className="w-full bg-white dark:bg-[#0A0A0A] border border-neutral-300 dark:border-white/15 rounded-xl p-3 text-xs text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:border-[#FF0000] shadow-2xs"
                  />
                </div>
              </div>

              {/* Privacy Consent Agreement */}
              <div className="pt-2">
                <label className="flex items-start gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    name="privacyAccepted"
                    checked={formData.privacyAccepted}
                    onChange={handleChange}
                    className="mt-1 w-4 h-4 accent-[#FF0000] rounded"
                  />
                  <span className="text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed">
                    {t.partnerForm.privacyConsent}
                  </span>
                </label>
                {errors.privacyAccepted && (
                  <p className="text-[11px] text-red-500 mt-1">{errors.privacyAccepted}</p>
                )}
              </div>

              {/* Submission Action */}
              <div className="pt-4 border-t border-neutral-200 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-neutral-500">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>Données strictement confidentielles et réservées au traitement DROVA.</span>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-8 py-3.5 bg-[#FF0000] hover:bg-[#e00000] active:scale-[0.98] disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-xl shadow-red-500/20 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>{t.partnerForm.submitting}</span>
                    </>
                  ) : (
                    <>
                      <span>{t.partnerForm.submit}</span>
                      <ArrowIcon className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </ScrollReveal>
        )}
      </div>
    </div>
  );
};
