import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  AgencyMarker,
  AgencyStatus,
  DEFAULT_DROVA_AGENCIES,
  sanitizeHttpUrl,
} from '../../config/agencies.ts';
import { useSiteContent } from '../../context/SiteContentContext.tsx';
import { useLanguage } from '../../i18n/LanguageContext.tsx';
import { ExternalLink, CheckCircle, Navigation, Clock, XCircle, Phone, MapPin } from 'lucide-react';

// Re-export default list for backwards compatibility
export const DROVA_AGENCIES: AgencyMarker[] = DEFAULT_DROVA_AGENCIES;

interface GoogleMapsViewProps {
  onSelectAgency?: (agency: AgencyMarker) => void;
}

export const GoogleMapsView: React.FC<GoogleMapsViewProps> = ({ onSelectAgency }) => {
  const { language, isRtl } = useLanguage();
  const { agencies, settings } = useSiteContent();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const apiKey: string = (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY || '';
  const [, setIsMapLoaded] = useState(false);
  const [selectedAgency, setSelectedAgency] = useState<AgencyMarker | null>(agencies[0] || null);
  const [filterWilaya, setFilterWilaya] = useState<string>('ALL');

  // Keep selected agency synced when live agencies update
  useEffect(() => {
    if (agencies.length === 0) {
      setSelectedAgency(null);
      return;
    }
    if (!selectedAgency || !agencies.some((a) => a.id === selectedAgency.id)) {
      setSelectedAgency(agencies[0]);
    }
  }, [agencies, selectedAgency]);

  // Load Google Maps JS API only when configured via build-time environment variable
  useEffect(() => {
    if (!apiKey) return;

    const existingScript = document.getElementById('google-maps-script');
    if (existingScript) {
      if ((window as any).google?.maps) {
        initGoogleMap();
      }
      return;
    }

    const script = document.createElement('script');
    script.id = 'google-maps-script';
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      initGoogleMap();
    };
    script.onerror = () => {
      setIsMapLoaded(false);
    };
    document.head.appendChild(script);
  }, [apiKey, agencies, language]);

  const initGoogleMap = () => {
    if (!mapContainerRef.current || !(window as any).google?.maps) return;

    try {
      const google = (window as any).google;
      const map = new google.maps.Map(mapContainerRef.current, {
        center: { lat: 35.5, lng: 2.5 },
        zoom: 6,
        mapTypeId: 'roadmap',
      });

      agencies.forEach((agency) => {
        const markerColor =
          agency.status === 'OPEN'
            ? '#FF0000'
            : agency.status === 'COMING_SOON'
            ? '#F59E0B'
            : '#6B7280';

        const marker = new google.maps.Marker({
          position: { lat: agency.lat, lng: agency.lng },
          map,
          title: language === 'ar' ? agency.nameAr : agency.nameFr,
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            fillColor: markerColor,
            fillOpacity: 1,
            strokeColor: '#FFFFFF',
            strokeWeight: 2,
            scale: 8,
          },
        });

        const container = document.createElement('div');
        container.style.color = '#0c0c0c';
        container.style.fontFamily = 'Cairo, sans-serif';
        container.style.padding = '6px';
        container.style.maxWidth = '240px';

        const titleEl = document.createElement('strong');
        titleEl.style.color = markerColor;
        titleEl.style.fontSize = '13px';
        titleEl.textContent = language === 'ar' ? agency.nameAr : agency.nameFr;
        container.appendChild(titleEl);

        const wilayaEl = document.createElement('div');
        wilayaEl.style.fontSize = '11px';
        wilayaEl.style.marginTop = '4px';
        wilayaEl.style.color = '#444';
        wilayaEl.textContent = `${agency.wilayaAr} (${agency.wilayaCode}) - ${agency.wilayaFr}`;
        container.appendChild(wilayaEl);

        const statusEl = document.createElement('div');
        statusEl.style.fontSize = '11px';
        statusEl.style.marginTop = '3px';
        statusEl.style.fontWeight = 'bold';
        statusEl.textContent =
          agency.status === 'OPEN'
            ? language === 'ar' ? 'الحالة: مفتوح' : 'Statut: Ouvert'
            : agency.status === 'COMING_SOON'
            ? language === 'ar' ? 'الحالة: قريباً' : 'Statut: Bientôt'
            : language === 'ar' ? 'الحالة: غير متاح حالياً' : 'Statut: Indisponible';
        container.appendChild(statusEl);

        if (agency.address) {
          const addrEl = document.createElement('div');
          addrEl.style.fontSize = '11px';
          addrEl.style.marginTop = '3px';
          addrEl.style.color = '#555';
          addrEl.textContent = agency.address;
          container.appendChild(addrEl);
        }

        if (agency.phone) {
          const phoneEl = document.createElement('div');
          phoneEl.style.fontSize = '11px';
          phoneEl.style.marginTop = '3px';
          phoneEl.style.color = '#222';
          phoneEl.textContent = agency.phone;
          container.appendChild(phoneEl);
        }

        const safeUrl = sanitizeHttpUrl(agency.mapsUrl);
        if (safeUrl) {
          const linkEl = document.createElement('a');
          linkEl.href = safeUrl;
          linkEl.target = '_blank';
          linkEl.rel = 'noopener noreferrer';
          linkEl.style.display = 'inline-block';
          linkEl.style.marginTop = '6px';
          linkEl.style.color = '#FF0000';
          linkEl.style.fontWeight = 'bold';
          linkEl.style.fontSize = '11px';
          linkEl.textContent = language === 'ar' ? 'فتح على خرائط Google' : 'Ouvrir sur Google Maps';
          container.appendChild(linkEl);
        }

        const infoWindow = new google.maps.InfoWindow({ content: container });
        marker.addListener('click', () => {
          infoWindow.open(map, marker);
          setSelectedAgency(agency);
          if (onSelectAgency) onSelectAgency(agency);
        });
      });

      setIsMapLoaded(true);
    } catch {
      setIsMapLoaded(false);
    }
  };

  const wilayaOptions = useMemo(() => {
    const map = new Map<string, { code: string; nameAr: string; nameFr: string }>();
    for (const a of agencies) {
      if (!map.has(a.wilayaCode)) {
        map.set(a.wilayaCode, { code: a.wilayaCode, nameAr: a.wilayaAr, nameFr: a.wilayaFr });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.code.localeCompare(b.code));
  }, [agencies]);

  const filteredAgencies = useMemo(
    () => (filterWilaya === 'ALL' ? agencies : agencies.filter((a) => a.wilayaCode === filterWilaya)),
    [agencies, filterWilaya]
  );

  const openCount = useMemo(() => agencies.filter((a) => a.status === 'OPEN').length, [agencies]);
  const selectedSafeUrl =
    sanitizeHttpUrl(selectedAgency?.mapsUrl) ||
    (selectedAgency
      ? `https://www.google.com/maps?q=${encodeURIComponent(`${selectedAgency.lat},${selectedAgency.lng}`)}`
      : undefined);

  const embedMapUrl = selectedAgency
    ? `https://maps.google.com/maps?q=${encodeURIComponent(
        `${selectedAgency.lat},${selectedAgency.lng}`
      )}&hl=${language === 'ar' ? 'ar' : 'fr'}&z=13&output=embed`
    : `https://maps.google.com/maps?q=Algeria&hl=${language === 'ar' ? 'ar' : 'fr'}&z=5&output=embed`;

  const renderStatusIcon = (status: AgencyStatus) => {
    if (status === 'COMING_SOON') {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-500">
          <Clock className="w-3 h-3" />
          {language === 'ar' ? 'قريباً' : 'Bientôt'}
        </span>
      );
    }
    if (status === 'CLOSED') {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-neutral-400">
          <XCircle className="w-3 h-3" />
          {language === 'ar' ? 'غير متاح' : 'Indisponible'}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-500">
        <CheckCircle className="w-3 h-3" />
        {language === 'ar' ? 'مفتوح' : 'Ouvert'}
      </span>
    );
  };

  return (
    <div className="relative rounded-2xl overflow-hidden border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#121212] shadow-xl">
      {/* Top Banner / Status */}
      <div className="p-4 sm:p-5 border-b border-neutral-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-neutral-50 dark:bg-[#161616]">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF0000] animate-pulse" />
            <h4 className="text-sm font-bold text-neutral-900 dark:text-white uppercase tracking-wider">
              {language === 'ar' ? 'خريطة مكاتب ومراكز DROVA Express' : 'DROVA Live Hubs Map'}
            </h4>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {language === 'ar'
              ? 'اختر أي مكتب لعرض موقعه الحقيقي مباشرة على الخريطة وفتح المسار.'
              : "Sélectionnez une agence pour afficher sa position réelle sur la carte."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-neutral-600 dark:text-neutral-300">
          <select
            value={filterWilaya}
            onChange={(e) => {
              const next = e.target.value;
              setFilterWilaya(next);
              const firstMatch = next === 'ALL' ? agencies[0] : agencies.find((a) => a.wilayaCode === next);
              if (firstMatch) setSelectedAgency(firstMatch);
            }}
            className="bg-white dark:bg-[#0C0C0C] border border-neutral-300 dark:border-white/15 rounded-lg px-2.5 py-1 text-xs font-sans font-semibold text-neutral-900 dark:text-white focus:outline-none focus:border-[#FF0000]"
          >
            <option value="ALL">{language === 'ar' ? 'كل الولايات' : 'Toutes les wilayas'}</option>
            {wilayaOptions.map((w) => (
              <option key={w.code} value={w.code}>
                {w.code} - {language === 'ar' ? w.nameAr : w.nameFr}
              </option>
            ))}
          </select>
          <span className="px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold">
            {openCount} {language === 'ar' ? 'مفتوح' : 'Ouverts'}
          </span>
          <span className="px-2.5 py-1 rounded-md bg-neutral-200/70 dark:bg-white/5 font-bold">
            {settings.NUMBER_OF_WILAYAS || '36'} {language === 'ar' ? 'ولاية' : 'Wilayas'}
          </span>
        </div>
      </div>

      {/* Main Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[480px]">
        {/* Interactive Map View (7 cols) */}
        <div className="lg:col-span-7 relative bg-neutral-900 min-h-[380px] flex flex-col">
          {apiKey ? (
            <div ref={mapContainerRef} className="w-full h-full min-h-[380px]" />
          ) : (
            <iframe
              key={`${selectedAgency?.id || 'dz'}-${language}`}
              title={
                selectedAgency
                  ? language === 'ar'
                    ? selectedAgency.nameAr
                    : selectedAgency.nameFr
                  : 'DROVA Express Algeria Map'
              }
              src={embedMapUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full flex-1 min-h-[360px] border-0"
              allowFullScreen
            />
          )}

          {/* Bottom selected agency bar */}
          {selectedAgency && (
            <div className="p-3.5 bg-neutral-950/95 text-white border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#FF0000] shrink-0" />
                  <span className="text-xs font-bold truncate">
                    {language === 'ar' ? selectedAgency.nameAr : selectedAgency.nameFr}
                  </span>
                  {renderStatusIcon(selectedAgency.status)}
                </div>
                <div className="text-[11px] text-neutral-400 mt-0.5 truncate">
                  {language === 'ar' ? selectedAgency.wilayaAr : selectedAgency.wilayaFr}
                  {selectedAgency.address ? ` · ${selectedAgency.address}` : ''}
                </div>
              </div>
              {selectedSafeUrl && (
                <a
                  href={selectedSafeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] font-bold text-white bg-[#FF0000] hover:bg-[#e00000] rounded-lg transition-colors shrink-0"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{language === 'ar' ? 'فتح المسار على Google Maps' : 'Ouvrir dans Google Maps'}</span>
                </a>
              )}
            </div>
          )}
        </div>

        {/* Agency Directory List (5 cols) */}
        <div className="lg:col-span-5 flex flex-col bg-white dark:bg-[#121212] border-t lg:border-t-0 lg:border-l border-neutral-200 dark:border-white/10">
          <div className="p-3.5 bg-neutral-100 dark:bg-[#181818] border-b border-neutral-200 dark:border-white/10 flex items-center justify-between text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            <span>{language === 'ar' ? 'مكاتب ومراكز DROVA Express' : 'Agences & Hubs DROVA Express'}</span>
            <span className="text-[#FF0000] font-mono">
              {filteredAgencies.length} {language === 'ar' ? 'مكتب' : 'agences'}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[420px] p-2 space-y-2">
            {filteredAgencies.map((agency) => {
              const isSelected = selectedAgency?.id === agency.id;
              const safeUrl = sanitizeHttpUrl(agency.mapsUrl);
              return (
                <div
                  key={agency.id}
                  onClick={() => {
                    setSelectedAgency(agency);
                    if (onSelectAgency) onSelectAgency(agency);
                  }}
                  className={`p-3 rounded-xl border transition-all cursor-pointer ${
                    isRtl ? 'text-right' : 'text-left'
                  } ${
                    isSelected
                      ? 'bg-neutral-50 dark:bg-[#1C1C1C] border-[#FF0000] shadow-sm'
                      : 'bg-white dark:bg-[#141414] hover:bg-neutral-50 dark:hover:bg-[#181818] border-neutral-200 dark:border-white/5'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-bold text-xs text-neutral-900 dark:text-white">
                      {language === 'ar' ? agency.nameAr : agency.nameFr}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {renderStatusIcon(agency.status)}
                      <span className="font-mono text-[10px] font-bold text-[#FF0000] bg-red-500/10 px-1.5 py-0.5 rounded">
                        W.{agency.wilayaCode}
                      </span>
                    </div>
                  </div>

                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1 flex items-center gap-1.5">
                    <Navigation className="w-3 h-3 text-neutral-400 shrink-0" />
                    <span>{language === 'ar' ? agency.wilayaAr : agency.wilayaFr}</span>
                  </p>

                  {agency.address && (
                    <p className="text-[10px] text-neutral-500 dark:text-neutral-400 mt-1">
                      {agency.address}
                    </p>
                  )}

                  {agency.phone && (
                    <p dir="ltr" className="text-[10px] font-mono text-neutral-600 dark:text-neutral-300 mt-1 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-[#FF0000] shrink-0" />
                      <span>{agency.phone}</span>
                    </p>
                  )}

                  <div className="mt-2.5 pt-2 border-t border-neutral-100 dark:border-white/5 flex items-center justify-between text-[11px] text-neutral-600 dark:text-neutral-400">
                    <span className="font-mono text-[10px] text-neutral-500">
                      {agency.lat.toFixed(3)}, {agency.lng.toFixed(3)}
                    </span>
                    {safeUrl ? (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 text-[#FF0000] hover:underline font-semibold"
                      >
                        <span>Google Maps</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-[10px] text-neutral-400">
                        {language === 'ar' ? 'فتح بالإحداثيات' : 'Voir sur la carte'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
