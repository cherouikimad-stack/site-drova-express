import React, { useState, useMemo, useEffect } from 'react';
import { WilayaData, WilayaStatus } from '../../config/coverage.ts';
import { sanitizeHttpUrl } from '../../config/agencies.ts';
import { useSiteContent } from '../../context/SiteContentContext.tsx';
import { useLanguage } from '../../i18n/LanguageContext.tsx';
import { useTheme } from '../../context/ThemeContext.tsx';
import { GoogleMapsView } from './GoogleMapsView.tsx';
import { AlgeriaVectorSvgMap } from './AlgeriaVectorSvgMap.tsx';
import {
  Search,
  MapPin,
  Building,
  CheckCircle2,
  Clock,
  XCircle,
  Map as MapIcon,
  Layers,
  Compass,
  ExternalLink,
} from 'lucide-react';

interface AlgeriaCoverageMapProps {
  onSelectWilaya?: (wilaya: WilayaData) => void;
  compact?: boolean;
}

type MacroRegion = 'ALL' | 'Centre' | 'Est' | 'Ouest' | 'Sud';

export const AlgeriaCoverageMap: React.FC<AlgeriaCoverageMapProps> = ({
  onSelectWilaya,
  compact = false,
}) => {
  const { t, isRtl, language } = useLanguage();
  const { isDark } = useTheme();
  const { wilayas, agencies, settings } = useSiteContent();
  const [activeTab, setActiveTab] = useState<'VECTOR_MAP' | 'GOOGLE_MAPS'>('VECTOR_MAP');
  const [selectedRegion, setSelectedRegion] = useState<MacroRegion>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'ALL' | WilayaStatus>('ALL');
  const [selectedWilayaCode, setSelectedWilayaCode] = useState<string>('16');

  const selectedWilaya = useMemo(
    () => wilayas.find((w) => w.code === selectedWilayaCode) || wilayas[0],
    [wilayas, selectedWilayaCode]
  );

  useEffect(() => {
    if (wilayas.length > 0 && !wilayas.some((w) => w.code === selectedWilayaCode)) {
      setSelectedWilayaCode(wilayas[0].code);
    }
  }, [wilayas, selectedWilayaCode]);

  const filteredWilayas = useMemo(() => {
    return wilayas.filter((w) => {
      const matchesSearch =
        w.code.includes(searchTerm) ||
        w.nameAr.toLowerCase().includes(searchTerm.toLowerCase()) ||
        w.nameFr.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'ALL' || w.status === filterStatus;
      const matchesRegion = selectedRegion === 'ALL' || w.region === selectedRegion;
      return matchesSearch && matchesStatus && matchesRegion;
    });
  }, [wilayas, searchTerm, filterStatus, selectedRegion]);

  const activeCount = useMemo(() => wilayas.filter((w) => w.status === 'ACTIVE').length, [wilayas]);
  const selectedWilayaOffices = useMemo(
    () => agencies.filter((a) => a.wilayaCode === selectedWilaya?.code),
    [agencies, selectedWilaya]
  );

  const openAgenciesCount = useMemo(() => agencies.filter((a) => a.status === 'OPEN').length, [agencies]);

  const handleWilayaClick = (w: WilayaData) => {
    setSelectedWilayaCode(w.code);
    if (onSelectWilaya) {
      onSelectWilaya(w);
    }
  };

  return (
    <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-xl transition-colors duration-300">
      {/* Header bar with controls */}
      <div className="p-5 sm:p-6 border-b border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#161616]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF0000]" />
              <h3 className="text-lg font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#FF0000]" />
                <span>{t.coverage.title}</span>
              </h3>
            </div>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1 max-w-xl">
              {t.coverage.notice}
            </p>
          </div>

          {/* Quick Metrics Bar & View Switcher */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-4 px-3.5 py-1.5 bg-white dark:bg-[#0C0C0C] rounded-xl border border-neutral-200 dark:border-white/10 text-xs font-mono">
              <div>
                <span className="text-neutral-500">Actives: </span>
                <span className="font-bold text-neutral-900 dark:text-white">{activeCount}/58</span>
              </div>
              <div className="w-px h-3 bg-neutral-200 dark:bg-white/10" />
              <div>
                <span className="text-neutral-500">Agences: </span>
                <span className="font-bold text-[#FF0000]">{settings.NUMBER_OF_AGENCIES || openAgenciesCount}</span>
              </div>
            </div>

            {/* View Switcher: Authentic SVG Vector Map vs Interactive Google Maps */}
            <div className="inline-flex p-1 bg-white dark:bg-[#0C0C0C] rounded-xl border border-neutral-200 dark:border-white/10 text-xs">
              <button
                onClick={() => setActiveTab('VECTOR_MAP')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'VECTOR_MAP'
                    ? 'bg-[#FF0000] text-white font-bold shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>خريطة الجزائر المتجهة (Vector)</span>
              </button>
              <button
                onClick={() => setActiveTab('GOOGLE_MAPS')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'GOOGLE_MAPS'
                    ? 'bg-[#FF0000] text-white font-bold shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" />
                <span>Google Maps Platform</span>
              </button>
            </div>
          </div>
        </div>

        {activeTab === 'VECTOR_MAP' && (
          <div className="mt-5 space-y-3">
            {/* NOEST-STYLE MACRO-REGION FILTER BUTTONS */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-neutral-500 dark:text-neutral-400 flex items-center gap-1 mr-1">
                <Compass className="w-3.5 h-3.5 text-[#FF0000]" />
                <span>المناطق الجغرافية:</span>
              </span>

              {(
                [
                  { id: 'ALL', labelAr: 'الكل (58 ولاية)', labelFr: 'Toutes les wilayas (58)' },
                  { id: 'Centre', labelAr: 'الوسط (Centre)', labelFr: 'Centre (10)' },
                  { id: 'Est', labelAr: 'الشرق (Est)', labelFr: 'Est (17)' },
                  { id: 'Ouest', labelAr: 'الغرب (Ouest)', labelFr: 'Ouest (12)' },
                  { id: 'Sud', labelAr: 'الجنوب (Sud)', labelFr: 'Sud (19)' },
                ] as const
              ).map((reg) => {
                const isCurrent = selectedRegion === reg.id;
                return (
                  <button
                    key={reg.id}
                    onClick={() => setSelectedRegion(reg.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                      isCurrent
                        ? 'bg-[#FF0000] text-white border-[#FF0000] shadow-sm font-bold scale-[1.02]'
                        : 'bg-white dark:bg-[#0C0C0C] text-neutral-700 dark:text-neutral-300 border-neutral-300 dark:border-white/10 hover:border-[#FF0000]/60'
                    }`}
                  >
                    {language === 'ar' ? reg.labelAr : reg.labelFr}
                  </button>
                );
              })}
            </div>

            {/* Search & Status Toolbar */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <div className="relative flex-1">
                <Search
                  className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 ${
                    isRtl ? 'right-3' : 'left-3'
                  }`}
                />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={t.coverage.searchPlaceholder}
                  className={`w-full bg-white dark:bg-[#0C0C0C] border border-neutral-300 dark:border-white/10 rounded-xl py-2 text-xs text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:border-[#FF0000] transition-colors shadow-2xs ${
                    isRtl ? 'pr-9 pl-3' : 'pl-9 pr-3'
                  }`}
                />
              </div>

              <div className="flex flex-wrap items-center gap-1 bg-white dark:bg-[#0C0C0C] p-1 rounded-xl border border-neutral-300 dark:border-white/10 shrink-0 shadow-2xs">
                {(['ALL', 'ACTIVE', 'COMING_SOON', 'INACTIVE'] as const).map((filter) => {
                  const label =
                    filter === 'ALL'
                      ? t.coverage.allFilter
                      : filter === 'ACTIVE'
                      ? t.coverage.activeFilter
                      : filter === 'COMING_SOON'
                      ? t.coverage.comingSoonFilter
                      : language === 'ar' ? 'غير متاحة' : 'Indisponible';
                  return (
                    <button
                      key={filter}
                      onClick={() => setFilterStatus(filter)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                        filterStatus === filter
                          ? 'bg-[#FF0000] text-white font-bold shadow-xs'
                          : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main View Display */}
      {activeTab === 'GOOGLE_MAPS' ? (
        <div className="p-4 sm:p-6">
          <GoogleMapsView />
        </div>
      ) : (
        /* AUTHENTIC 58 WILAYAS ALGERIA VECTOR MAP */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
          {/* SVG Map Section (7 cols) */}
          <div className="lg:col-span-7 p-6 bg-neutral-100/70 dark:bg-[#0E0E0E] flex flex-col items-center justify-center relative min-h-[500px] border-b lg:border-b-0 lg:border-r border-neutral-200 dark:border-white/10">
            {/* Radar matrix backdrop */}
            <div className="absolute inset-0 bg-grid-pattern opacity-40 pointer-events-none" />

            {/* Region Legend overlay */}
            <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5 bg-white/90 dark:bg-[#141414]/90 p-2.5 rounded-xl border border-neutral-200 dark:border-white/10 text-[10px] font-mono backdrop-blur-md shadow-sm">
              <div className="text-[11px] font-bold text-neutral-800 dark:text-white mb-0.5">
                RÉGIONS LOGISTIQUES DZ
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#FF0000]" />
                <span className="text-neutral-700 dark:text-neutral-300">Alger Hub Central (16)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-sm bg-neutral-800 dark:bg-white" />
                <span className="text-neutral-700 dark:text-neutral-300">Wilayas Actives</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-sm bg-neutral-300 dark:bg-neutral-700" />
                <span className="text-neutral-700 dark:text-neutral-300">Expansion en cours</span>
              </div>
            </div>

            {/* SVG Map Container with Authentic 58 Wilayas Vector Geometry */}
            <div className="relative w-full flex flex-col items-center justify-center">
              <AlgeriaVectorSvgMap
                selectedWilaya={selectedWilaya}
                onSelectWilaya={handleWilayaClick}
                selectedRegion={selectedRegion}
                searchTerm={searchTerm}
                filterStatus={filterStatus}
              />

              {/* FLOATING NOEST-STYLE WILAYA INSPECTION CARD */}
              {selectedWilaya && (
                <div className="mt-3 w-full max-w-sm bg-white/95 dark:bg-[#141414]/95 border-2 border-[#FF0000]/40 p-4 rounded-2xl backdrop-blur-md shadow-xl transition-all animate-in fade-in zoom-in-95">
                  <div className="flex items-center justify-between gap-3 mb-1.5">
                    <span className="font-mono text-xs font-black text-white bg-[#FF0000] px-2 py-0.5 rounded-md">
                      WILAYA {selectedWilaya.code}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        selectedWilaya.status === 'ACTIVE'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                          : selectedWilaya.status === 'COMING_SOON'
                          ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                          : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                      }`}
                    >
                      {selectedWilaya.status === 'ACTIVE'
                        ? t.coverage.activeStatus
                        : selectedWilaya.status === 'COMING_SOON'
                        ? t.coverage.comingSoonStatus
                        : language === 'ar' ? 'غير متوفرة حالياً' : 'Non disponible'}
                    </span>
                  </div>

                  <div className="text-sm font-bold text-neutral-900 dark:text-white flex items-center justify-between">
                    <span>
                      {language === 'ar' ? selectedWilaya.nameAr : selectedWilaya.nameFr}
                    </span>
                    <span className="text-xs text-neutral-500 font-normal">
                      ({selectedWilaya.nameFr})
                    </span>
                  </div>

                  <div className="mt-2 text-[11px] text-neutral-600 dark:text-neutral-400 flex items-center justify-between border-t border-neutral-200 dark:border-white/10 pt-2 font-mono">
                    <span className="flex items-center gap-1">
                      <Building className="w-3 h-3 text-[#FF0000]" />
                      <span>
                        {selectedWilayaOffices.length > 0
                          ? `${selectedWilayaOffices.length} ${language === 'ar' ? 'مكتب مفتوح' : 'bureau(x)'}`
                          : language === 'ar'
                          ? 'ولاية مغطاة'
                          : 'Wilaya couverte'}
                      </span>
                    </span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                      {selectedWilaya.homeDelivery ? '✓ Domicile' : '—'}
                    </span>
                    {selectedWilayaOffices.length > 0 && (
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                        ✓ Stop-Desk
                      </span>
                    )}
                  </div>

                  {selectedWilayaOffices.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-neutral-200 dark:border-white/10 space-y-1.5">
                      {selectedWilayaOffices.map((office) => {
                        const safeUrl = sanitizeHttpUrl(office.mapsUrl);
                        return (
                          <div
                            key={office.id}
                            className="flex items-center justify-between gap-2 text-xs bg-neutral-50 dark:bg-[#1C1C1C] px-2.5 py-1.5 rounded-lg"
                          >
                            <div className="min-w-0">
                              <span className="font-semibold text-neutral-900 dark:text-white block truncate">
                                {language === 'ar' ? office.nameAr : office.nameFr}
                              </span>
                              <span className="text-[10px] text-neutral-500">
                                {office.status === 'OPEN'
                                  ? language === 'ar' ? 'مفتوح' : 'Ouvert'
                                  : office.status === 'COMING_SOON'
                                  ? language === 'ar' ? 'قريباً' : 'Bientôt'
                                  : language === 'ar' ? 'غير متاح' : 'Indisponible'}
                              </span>
                            </div>
                            {safeUrl && (
                              <a
                                href={safeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#FF0000] hover:underline shrink-0"
                              >
                                <span>Maps</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Wilayas Scrollable Directory (5 cols) */}
          <div className="lg:col-span-5 flex flex-col h-[520px] sm:h-[600px] bg-white dark:bg-[#121212]">
            <div className="p-3.5 bg-neutral-100 dark:bg-[#181818] border-b border-neutral-200 dark:border-white/10 text-xs font-mono text-neutral-600 dark:text-neutral-400 flex items-center justify-between">
              <span>{filteredWilayas.length} {t.coverage.title}</span>
              <span className="text-[#FF0000] font-bold">58 WILAYAS DZ</span>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
              {filteredWilayas.length === 0 ? (
                <div className="p-8 text-center text-xs text-neutral-500">
                  Aucune wilaya ne correspond à vos filtres.
                </div>
              ) : (
                filteredWilayas.map((w) => {
                  const isSelected = selectedWilaya?.code === w.code;
                  const isActive = w.status === 'ACTIVE';

                  return (
                    <button
                      key={w.code}
                      onClick={() => handleWilayaClick(w)}
                      className={`w-full p-2.5 rounded-xl text-left transition-all flex items-center justify-between cursor-pointer ${
                        isSelected
                          ? 'bg-neutral-100 dark:bg-[#1F1F1F] border border-[#FF0000] text-neutral-900 dark:text-white shadow-xs'
                          : 'bg-neutral-50 dark:bg-[#141414] hover:bg-neutral-100 dark:hover:bg-[#1A1A1A] border border-neutral-200/70 dark:border-white/5 text-neutral-700 dark:text-neutral-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs font-bold text-neutral-500 dark:text-neutral-400 w-6 text-center shrink-0">
                          {w.code}
                        </span>
                        <div>
                          <div className="text-xs font-semibold text-neutral-900 dark:text-white">
                            {language === 'ar' ? w.nameAr : w.nameFr}
                            <span className="text-neutral-500 text-[11px] font-normal mx-1">
                              ({w.nameFr})
                            </span>
                          </div>
                          <div className="text-[10px] text-neutral-500 dark:text-neutral-400 flex items-center gap-2 mt-0.5">
                            <span className="font-semibold text-[#FF0000]">{w.region}</span>
                            {w.agencies > 0 && (
                              <>
                                <span>·</span>
                                <span className="font-semibold text-neutral-700 dark:text-neutral-300">
                                  {language === 'ar'
                                    ? `${w.agencies} مكتب`
                                    : `${w.agencies} bureau(x)`}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 flex items-center gap-1.5">
                        {isActive ? (
                          <span className="inline-flex items-center text-[10px] font-bold text-emerald-600 dark:text-emerald-400 gap-1 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>{t.coverage.activeFilter}</span>
                          </span>
                        ) : w.status === 'COMING_SOON' ? (
                          <span className="inline-flex items-center text-[10px] font-bold text-amber-600 dark:text-amber-400 gap-1 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                            <Clock className="w-3 h-3" />
                            <span>{t.coverage.comingSoonFilter}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center text-[10px] text-neutral-500 dark:text-neutral-400 gap-1 bg-neutral-200 dark:bg-neutral-900 px-2 py-0.5 rounded border border-neutral-300 dark:border-white/5">
                            <XCircle className="w-3 h-3" />
                            <span>{language === 'ar' ? 'غير متاحة' : 'Indisponible'}</span>
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
