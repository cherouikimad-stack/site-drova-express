import React, { useState } from 'react';
import { AgencyStatus, sanitizeHttpUrl } from '../../config/agencies.ts';
import { useSiteContent } from '../../context/SiteContentContext.tsx';
import { useLanguage } from '../../i18n/LanguageContext.tsx';
import { Search, MapPin, ExternalLink, CheckCircle, Clock, XCircle, Phone } from 'lucide-react';

export const AgencyLocator: React.FC = () => {
  const { language, isRtl } = useLanguage();
  const { agencies, settings } = useSiteContent();
  const [search, setSearch] = useState('');
  const [selectedWilaya, setSelectedWilaya] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AgencyStatus>('ALL');

  const wilayasWithAgencies = Array.from(
    new Map(
      agencies.map((a) => [
        a.wilayaCode,
        { code: a.wilayaCode, nameAr: a.wilayaAr, nameFr: a.wilayaFr },
      ])
    ).values()
  ).sort((a, b) => a.code.localeCompare(b.code));

  const filtered = agencies.filter((agency) => {
    const matchesWilaya = selectedWilaya === 'ALL' || agency.wilayaCode === selectedWilaya;
    const matchesStatus = statusFilter === 'ALL' || agency.status === statusFilter;
    const q = search.toLowerCase();
    const matchesText =
      agency.nameAr.toLowerCase().includes(q) ||
      agency.nameFr.toLowerCase().includes(q) ||
      agency.wilayaAr.toLowerCase().includes(q) ||
      agency.wilayaFr.toLowerCase().includes(q) ||
      agency.wilayaCode.includes(search) ||
      (agency.address || '').toLowerCase().includes(q);
    return matchesWilaya && matchesStatus && matchesText;
  });

  const openCount = agencies.filter((a) => a.status === 'OPEN').length;

  const renderStatusBadge = (status: AgencyStatus) => {
    if (status === 'COMING_SOON') {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600 dark:text-amber-400">
          <Clock className="w-3 h-3" />
          <span>{language === 'ar' ? 'قريباً' : 'Bientôt'}</span>
        </span>
      );
    }
    if (status === 'CLOSED') {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-neutral-500 dark:text-neutral-400">
          <XCircle className="w-3 h-3" />
          <span>{language === 'ar' ? 'غير متاح حالياً' : 'Indisponible'}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
        <CheckCircle className="w-3 h-3" />
        <span>{language === 'ar' ? 'مفتوح' : 'Ouvert'}</span>
      </span>
    );
  };

  return (
    <div className="bg-white dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl shadow-xl overflow-hidden transition-colors">
      <div className="p-5 sm:p-6 bg-neutral-50 dark:bg-[#181818] border-b border-neutral-200 dark:border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF0000]" />
            <h3 className="text-base font-bold text-neutral-900 dark:text-white">
              {language === 'ar'
                ? `شبكة مكاتب الاستلام (${openCount} مكتب مفتوح)`
                : `Réseau d'Agences et Stop-Desk (${openCount} ouverts)`}
            </h3>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            {language === 'ar'
              ? `المكاتب الرسمية ومواقعها على الخريطة (تغطية ${settings.NUMBER_OF_WILAYAS || '35+'} ولاية)`
              : `Agences officielles et localisations GPS (couverture ${settings.NUMBER_OF_WILAYAS || '35+'} wilayas)`}
          </p>
        </div>

        {/* Search, Status & Wilaya Filters */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search
              className={`absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-400 ${
                isRtl ? 'right-2.5' : 'left-2.5'
              }`}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                language === 'ar' ? 'ابحث باسم المكتب أو الولاية...' : 'Commune ou wilaya...'
              }
              className={`bg-white dark:bg-[#0C0C0C] border border-neutral-300 dark:border-white/15 rounded-xl py-1.5 text-xs text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:border-[#FF0000] w-52 ${
                isRtl ? 'pr-8 pl-3' : 'pl-8 pr-3'
              }`}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | AgencyStatus)}
            className="bg-white dark:bg-[#0C0C0C] border border-neutral-300 dark:border-white/15 rounded-xl px-3 py-1.5 text-xs font-semibold text-neutral-900 dark:text-white focus:outline-none focus:border-[#FF0000]"
          >
            <option value="ALL">{language === 'ar' ? 'كل الحالات' : 'Tous les statuts'}</option>
            <option value="OPEN">{language === 'ar' ? 'مفتوح' : 'Ouvert'}</option>
            <option value="COMING_SOON">{language === 'ar' ? 'قريباً' : 'Bientôt'}</option>
            <option value="CLOSED">{language === 'ar' ? 'غير متاح حالياً' : 'Indisponible'}</option>
          </select>

          <select
            value={selectedWilaya}
            onChange={(e) => setSelectedWilaya(e.target.value)}
            className="bg-white dark:bg-[#0C0C0C] border border-neutral-300 dark:border-white/15 rounded-xl px-3 py-1.5 text-xs font-semibold text-neutral-900 dark:text-white focus:outline-none focus:border-[#FF0000]"
          >
            <option value="ALL">{language === 'ar' ? 'جميع الولايات' : 'Toutes les wilayas'}</option>
            {wilayasWithAgencies.map((w) => (
              <option key={w.code} value={w.code}>
                {w.code} - {language === 'ar' ? w.nameAr : w.nameFr}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.length === 0 ? (
          <div className="col-span-full py-10 text-center text-xs text-neutral-500 dark:text-neutral-400">
            {language === 'ar' ? 'لا توجد مكاتب مطابقة للبحث.' : 'Aucun bureau ne correspond à vos filtres.'}
          </div>
        ) : (
          filtered.map((agency) => {
            const safeMapsUrl = sanitizeHttpUrl(agency.mapsUrl);
            return (
              <div
                key={agency.id}
                className="p-4 rounded-xl border border-neutral-200 dark:border-white/10 bg-neutral-50/60 dark:bg-[#181818] hover:border-[#FF0000]/60 transition-all flex flex-col justify-between space-y-3 group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold text-[#FF0000] bg-red-500/10 px-2 py-0.5 rounded">
                      WILAYA {agency.wilayaCode}
                    </span>
                    {renderStatusBadge(agency.status)}
                  </div>

                  <h4 className="font-bold text-sm text-neutral-900 dark:text-white mt-2 group-hover:text-[#FF0000] transition-colors">
                    {language === 'ar' ? agency.nameAr : agency.nameFr}
                  </h4>

                  <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                    <span>
                      {language === 'ar' ? `ولاية ${agency.wilayaAr}` : `Wilaya de ${agency.wilayaFr}`}
                    </span>
                  </div>

                  {agency.address && (
                    <p className="mt-1.5 text-[11px] text-neutral-500 dark:text-neutral-400 leading-relaxed">
                      {agency.address}
                    </p>
                  )}

                  {agency.phone && (
                    <p
                      dir="ltr"
                      className="mt-1.5 text-[11px] font-mono text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5"
                    >
                      <Phone className="w-3 h-3 text-[#FF0000] shrink-0" />
                      <span>{agency.phone}</span>
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-neutral-200 dark:border-white/10 flex items-center justify-between">
                  <span className="text-[10px] font-semibold text-neutral-500 uppercase tracking-wider">
                    DROVA EXPRESS
                  </span>
                  {safeMapsUrl ? (
                    <a
                      href={safeMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#FF0000] hover:underline"
                    >
                      <span>{language === 'ar' ? 'الموقع على الخريطة' : 'Google Maps'}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="text-[11px] text-neutral-400">
                      {language === 'ar' ? 'الموقع قريباً' : 'Lien GPS bientôt'}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
