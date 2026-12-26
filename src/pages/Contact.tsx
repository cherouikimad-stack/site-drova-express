import React, { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { useSiteContent } from '../context/SiteContentContext.tsx';
import { validateContactSubmission } from '../utils/validation.ts';
import { postJsonWithRetry, getFormSubmitErrorMessage } from '../utils/api.ts';
import { ScrollReveal } from '../components/common/ScrollReveal.tsx';
import { Mail, Phone, MapPin, Clock, CheckCircle2, AlertCircle, ArrowRight, ArrowLeft } from 'lucide-react';

interface ContactProps {
  onNavigate: (path: string) => void;
}

export const Contact: React.FC<ContactProps> = ({ onNavigate }) => {
  const { t, isRtl, language } = useLanguage();
  const { settings } = useSiteContent();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    subject: '',
    message: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const validation = validateContactSubmission(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await postJsonWithRetry('/api/contact', formData);

      if (!result.ok) {
        if (result.data?.errors) {
          setErrors(result.data.errors);
        } else {
          setServerError(getFormSubmitErrorMessage(result, language));
        }
        return;
      }

      setIsSuccess(true);
      setFormData({ name: '', phone: '', email: '', subject: '', message: '' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#0C0C0C] text-neutral-900 dark:text-white pt-32 pb-24 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <ScrollReveal direction="up">
          <div className="max-w-3xl mb-14">
            <span className="text-xs font-mono text-[#FF0000] uppercase tracking-wider font-bold">
              CANAUX DE COMMUNICATION
            </span>
            <h1 className="text-3xl sm:text-5xl font-black text-neutral-950 dark:text-white tracking-tight mt-1">
              {t.contact.title}
            </h1>
            <p className="text-base sm:text-lg text-neutral-600 dark:text-neutral-300 mt-2">
              {t.contact.subtitle}
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column: Direct Contact Info (5 cols) */}
          <ScrollReveal direction="up" delay={50} className="lg:col-span-5 space-y-6">
            <div className="bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
              <h3 className="text-base font-bold text-neutral-950 dark:text-white font-mono uppercase tracking-wider">
                {t.contact.directContact}
              </h3>

              <div className="space-y-4 text-xs">
                <div className="flex items-start gap-3 p-3.5 bg-white dark:bg-[#181818] rounded-xl border border-neutral-200 dark:border-white/5 shadow-2xs">
                  <MapPin className="w-4 h-4 text-[#FF0000] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-neutral-500 font-mono uppercase text-[10px] mb-0.5">
                      {t.contact.hqTitle}
                    </div>
                    <div dir="ltr" className="text-neutral-900 dark:text-white font-semibold">
                      {settings.HEADQUARTERS || t.contact.hqAddress}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3.5 bg-white dark:bg-[#181818] rounded-xl border border-neutral-200 dark:border-white/5 shadow-2xs">
                  <Phone className="w-4 h-4 text-[#FF0000] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-neutral-500 font-mono uppercase text-[10px] mb-0.5">
                      Ligne téléphonique
                    </div>
                    <div dir="ltr" className="text-neutral-900 dark:text-white font-mono font-semibold leading-relaxed">
                      {settings.SUPPORT_PHONE || '0564 91 34 40 / 0564 91 34 41 / 0564 91 34 42 / 0564 91 34 43 / 0564 91 34 44'}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3.5 bg-white dark:bg-[#181818] rounded-xl border border-neutral-200 dark:border-white/5 shadow-2xs">
                  <Mail className="w-4 h-4 text-[#FF0000] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-neutral-500 font-mono uppercase text-[10px] mb-0.5">
                      Courrier électronique
                    </div>
                    <div className="text-neutral-900 dark:text-white font-mono font-semibold">
                      {settings.SUPPORT_EMAIL || 'contact@drovaexpress.com'}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3.5 bg-white dark:bg-[#181818] rounded-xl border border-neutral-200 dark:border-white/5 shadow-2xs">
                  <Clock className="w-4 h-4 text-[#FF0000] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-neutral-500 font-mono uppercase text-[10px] mb-0.5">
                      Horaires d’assistance
                    </div>
                    <div className="text-neutral-900 dark:text-white">
                      {settings.WORKING_HOURS || 'Du Samedi au Jeudi : 08h30 – 17h00'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Regional Reclamation Service Box */}
            <div className="bg-neutral-50 dark:bg-[#141414] border border-[#FF0000]/25 rounded-2xl p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-neutral-950 dark:text-white flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#FF0000]" />
                  <span>
                    {language === 'ar'
                      ? 'مصلحة الشكاوى حسب الجهة'
                      : 'Service Réclamation par Région'}
                  </span>
                </h3>
                <span className="text-[10px] font-mono font-bold text-[#FF0000] uppercase">
                  RÉCLAMATION
                </span>
              </div>

              <div className="space-y-2.5">
                {[
                  {
                    id: 'east',
                    label: language === 'ar' ? 'الشرق (Est)' : 'Est (الشرق)',
                    phone: settings.RECLAMATION_PHONE_EAST || '0564 91 34 38',
                  },
                  {
                    id: 'center-south',
                    label: language === 'ar' ? 'الوسط والجنوب (Centre & Sud)' : 'Centre & Sud (الوسط والجنوب)',
                    phone: settings.RECLAMATION_PHONE_CENTER_SOUTH || '0564 91 34 41',
                  },
                  {
                    id: 'west',
                    label: language === 'ar' ? 'الغرب (Ouest)' : 'Ouest (الغرب)',
                    phone: settings.RECLAMATION_PHONE_WEST || '0564 91 34 43',
                  },
                ].map((reg) => (
                  <a
                    key={reg.id}
                    href={`tel:${reg.phone.replace(/[^\d+]/g, '')}`}
                    className="flex items-center justify-between gap-3 p-3 bg-white dark:bg-[#181818] border border-neutral-200 dark:border-white/5 hover:border-[#FF0000]/60 rounded-xl transition-colors"
                  >
                    <span className="text-xs font-bold text-neutral-900 dark:text-white">
                      {reg.label}
                    </span>
                    <span dir="ltr" className="text-xs font-mono font-black text-[#FF0000]">
                      {reg.phone}
                    </span>
                  </a>
                ))}
              </div>
            </div>

            {/* Merchant Shortcut */}
            <div className="bg-neutral-50 dark:bg-[#181818] border border-neutral-200 dark:border-white/10 rounded-2xl p-6 shadow-sm">
              <h4 className="text-sm font-bold text-neutral-950 dark:text-white mb-1">
                Vous souhaitez ouvrir un compte marchand ?
              </h4>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-4">
                Utilisez le formulaire d’inscription directe pour accélérer votre activation commerciale.
              </p>
              <button
                onClick={() => onNavigate('/become-a-partner')}
                className="w-full py-2.5 bg-[#FF0000] hover:bg-[#e00000] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
              >
                <span>Accéder au formulaire marchand</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </button>
            </div>
          </ScrollReveal>

          {/* Right Column: Contact Form (7 cols) */}
          <ScrollReveal direction="up" delay={100} className="lg:col-span-7">
            <div className="bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-6 sm:p-10 shadow-xl">
              {isSuccess ? (
                <div className="p-8 text-center animate-in fade-in">
                  <div className="w-14 h-14 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-bold text-neutral-950 dark:text-white mb-2">Message envoyé !</h3>
                  <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 max-w-md mx-auto leading-relaxed mb-6">
                    {t.contact.successMessage}
                  </p>
                  <button
                    onClick={() => setIsSuccess(false)}
                    className="px-6 py-2.5 bg-neutral-200 hover:bg-neutral-300 dark:bg-[#1C1C1C] dark:hover:bg-[#252525] border border-neutral-300 dark:border-white/10 text-neutral-900 dark:text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                  >
                    Envoyer un autre message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {serverError && (
                    <div className="p-3.5 bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-200 text-xs rounded-xl flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-[#FF0000] shrink-0" />
                      <span>{serverError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                        {t.contact.nameLabel} *
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Votre nom complet"
                        className={`w-full bg-white dark:bg-[#0A0A0A] border rounded-xl px-3.5 py-2.5 text-xs text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none transition-colors shadow-2xs ${
                          errors.name ? 'border-red-500' : 'border-neutral-300 dark:border-white/15 focus:border-[#FF0000]'
                        }`}
                      />
                      {errors.name && (
                        <p className="text-[11px] text-red-500 mt-1">{errors.name}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                        {t.contact.phoneLabel} *
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="0550 12 34 56"
                        className={`w-full bg-white dark:bg-[#0A0A0A] border rounded-xl px-3.5 py-2.5 text-xs font-mono text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none transition-colors shadow-2xs ${
                          errors.phone ? 'border-red-500' : 'border-neutral-300 dark:border-white/15 focus:border-[#FF0000]'
                        }`}
                      />
                      {errors.phone && (
                        <p className="text-[11px] text-red-500 mt-1">{errors.phone}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                        {t.contact.emailLabel}
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="nom@exemple.com (Optionnel)"
                        className={`w-full bg-white dark:bg-[#0A0A0A] border rounded-xl px-3.5 py-2.5 text-xs text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none transition-colors shadow-2xs ${
                          errors.email ? 'border-red-500' : 'border-neutral-300 dark:border-white/15 focus:border-[#FF0000]'
                        }`}
                      />
                      {errors.email && (
                        <p className="text-[11px] text-red-500 mt-1">{errors.email}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                        {t.contact.subjectLabel} *
                      </label>
                      <input
                        type="text"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        placeholder="Demande d'information, réclamation, devis..."
                        className={`w-full bg-white dark:bg-[#0A0A0A] border rounded-xl px-3.5 py-2.5 text-xs text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none transition-colors shadow-2xs ${
                          errors.subject ? 'border-red-500' : 'border-neutral-300 dark:border-white/15 focus:border-[#FF0000]'
                        }`}
                      />
                      {errors.subject && (
                        <p className="text-[11px] text-red-500 mt-1">{errors.subject}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      {t.contact.messageLabel} *
                    </label>
                    <textarea
                      name="message"
                      rows={5}
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Détaillez votre demande pour nous permettre de vous répondre au mieux..."
                      className={`w-full bg-white dark:bg-[#0A0A0A] border rounded-xl p-3 text-xs text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none transition-colors shadow-2xs ${
                        errors.message ? 'border-red-500' : 'border-neutral-300 dark:border-white/15 focus:border-[#FF0000]'
                      }`}
                    />
                    {errors.message && (
                      <p className="text-[11px] text-red-500 mt-1">{errors.message}</p>
                    )}
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-8 py-3.5 bg-[#FF0000] hover:bg-[#e00000] active:scale-[0.98] disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-xl shadow-red-500/20 flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>{t.contact.submitting}</span>
                        </>
                      ) : (
                        <>
                          <span>{t.contact.submitBtn}</span>
                          <ArrowIcon className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </div>
  );
};
