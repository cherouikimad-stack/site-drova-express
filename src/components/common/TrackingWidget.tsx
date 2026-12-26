import React, { useState } from 'react';
import {
  getEcotrackTrackingUrl,
  navigateToEcotrackTracking,
  resolveEcotrackBaseUrl,
} from '../../services/externalTrackingApi.ts';
import { useLanguage } from '../../i18n/LanguageContext.tsx';
import { useSiteContent } from '../../context/SiteContentContext.tsx';
import {
  Search,
  Truck,
  ExternalLink,
  CheckCircle2,
  Package,
} from 'lucide-react';

interface TrackingWidgetProps {
  initialCode?: string;
  className?: string;
  onCodeChange?: (code: string) => void;
}

export const TrackingWidget: React.FC<TrackingWidgetProps> = ({
  initialCode = '',
  className = '',
  onCodeChange,
}) => {
  const { isRtl, language } = useLanguage();
  const { settings } = useSiteContent();
  const baseUrl = resolveEcotrackBaseUrl(settings.ECOTRACK_BASE_URL);
  const [code, setCode] = useState(initialCode);
  const [submittedCode, setSubmittedCode] = useState(initialCode.trim());
  const [hasSearched, setHasSearched] = useState(Boolean(initialCode.trim()));

  const trimmedCode = code.trim();
  const directUrl = trimmedCode ? getEcotrackTrackingUrl(trimmedCode, baseUrl) : '';
  const submittedUrl = submittedCode ? getEcotrackTrackingUrl(submittedCode, baseUrl) : '';

  const handleTrack = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = code.trim();
    if (!clean) return;

    setSubmittedCode(clean);
    setHasSearched(true);
    if (onCodeChange) onCodeChange(clean);

    navigateToEcotrackTracking(clean, baseUrl);
  };

  const buttonLabel =
    language === 'ar'
      ? 'تتبع طلبيتك'
      : language === 'en'
      ? 'Track my parcel'
      : 'Suivre mon colis';

  return (
    <div
      className={`bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/10 rounded-2xl p-6 sm:p-8 shadow-xl font-cairo transition-colors ${className}`}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-5 border-b border-neutral-200 dark:border-white/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#FF0000] tracking-wider mb-1 uppercase">
            <span className="w-2 h-2 rounded-full bg-[#FF0000] animate-pulse" />
            <span>SUIVEZ EN LIGNE VOS COLIS</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-neutral-900 dark:text-white tracking-tight">
            {language === 'ar'
              ? 'تتبع شحنتك وطرودك أونلاين'
              : language === 'en'
              ? 'Track Your Parcel Online'
              : 'Suivez en Ligne Vos Colis'}
          </h3>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            {language === 'ar'
              ? 'أدخل رقم تتبع الكولي (Tracking ID) ليتم تحويلك مباشرة لمتابعة حالته عبر منصة التتبع المعتمدة'
              : language === 'en'
              ? 'Enter your tracking ID to go directly to the live parcel tracking page'
              : 'Entrez votre identifiant colis pour être redirigé directement vers le suivi en direct'}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto px-3 py-1.5 rounded-xl bg-neutral-100 dark:bg-[#1A1A1A] border border-neutral-200 dark:border-white/10 text-xs font-mono text-neutral-600 dark:text-neutral-300">
          <Truck className="w-4 h-4 text-[#FF0000]" />
          <span>DROVA EXPRESS · ECOTRACK</span>
        </div>
      </div>

      {/* Input Form */}
      <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={
              language === 'ar'
                ? 'أدخل رقم التتبع (مثال: ECOTRACK أو رقم الكولي)...'
                : language === 'en'
                ? 'Enter tracking ID...'
                : 'Entrez le numéro de suivi (ID colis)...'
            }
            dir="ltr"
            className={`w-full bg-neutral-50 dark:bg-[#080808] border border-neutral-300 dark:border-white/15 rounded-xl py-3.5 text-sm font-mono text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:border-[#FF0000] transition-colors shadow-2xs ${
              isRtl ? 'pr-4 pl-4 text-right' : 'pl-4 pr-4 text-left'
            }`}
          />
        </div>
        {trimmedCode ? (
          <a
            href={directUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              setSubmittedCode(trimmedCode);
              setHasSearched(true);
              if (onCodeChange) onCodeChange(trimmedCode);
            }}
            className="px-8 py-3.5 bg-[#FF0000] hover:bg-[#e00000] active:scale-[0.98] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0 shadow-md"
          >
            <Search className="w-4 h-4" />
            <span>{buttonLabel}</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-90" />
          </a>
        ) : (
          <button
            type="submit"
            disabled={!trimmedCode}
            className="px-8 py-3.5 bg-[#FF0000] hover:bg-[#e00000] active:scale-[0.98] disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0 shadow-md"
          >
            <Search className="w-4 h-4" />
            <span>{buttonLabel}</span>
          </button>
        )}
      </form>

      {/* Helper note */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500">
        <span className="flex items-center gap-1.5">
          <Package className="w-3.5 h-3.5 text-[#FF0000]" />
          <span>
            {language === 'ar'
              ? 'يتم فتح صفحة التتبع الرسمية مباشرة على:'
              : language === 'en'
              ? 'Opens live tracking directly at:'
              : 'Ouvre le suivi officiel directement sur :'}
          </span>
        </span>
        <span dir="ltr" className="font-mono text-[11px] text-neutral-600 dark:text-neutral-400">
          {baseUrl.replace(/^https?:\/\//, '')}{trimmedCode || '{tracking}'}
        </span>
      </div>

      {/* Direct Tracking Confirmation Card */}
      {hasSearched && submittedCode && (
        <div className="mt-8 pt-6 border-t border-neutral-200 dark:border-white/10 animate-in fade-in duration-300">
          <div className="p-5 sm:p-6 rounded-2xl bg-neutral-50 dark:bg-[#181818] border border-neutral-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {language === 'ar'
                    ? 'رابط التتبع المباشر جاهز'
                    : language === 'en'
                    ? 'Direct tracking link ready'
                    : 'Lien de suivi direct prêt'}
                </span>
              </div>
              <div className="text-sm font-bold text-neutral-900 dark:text-white flex flex-wrap items-center gap-2">
                <span>
                  {language === 'ar' ? 'رقم الطرد:' : language === 'en' ? 'Tracking ID:' : 'N° Colis :'}
                </span>
                <span
                  dir="ltr"
                  className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-neutral-200 dark:bg-white/10 text-neutral-900 dark:text-white"
                >
                  {submittedCode}
                </span>
              </div>
              <p dir="ltr" className="text-[11px] font-mono text-neutral-500 truncate">
                {submittedUrl}
              </p>
            </div>

            <a
              href={submittedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 bg-[#FF0000] hover:bg-[#e00000] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 shrink-0 shadow-md"
            >
              <span>
                {language === 'ar'
                  ? 'فتح التتبع على Ecotrack'
                  : language === 'en'
                  ? 'Open on Ecotrack'
                  : 'Ouvrir sur Ecotrack'}
              </span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
