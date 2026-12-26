import React, { useState, useEffect, useRef } from 'react';
import {
  AgencyMarker,
  AgencyStatus,
  DEFAULT_DROVA_AGENCIES,
  sanitizeHttpUrl,
} from '../../config/agencies.ts';
import { useSiteContent } from '../../context/SiteContentContext.tsx';
import { useLanguage } from '../../i18n/LanguageContext.tsx';
import { MapPin, Key, ExternalLink, CheckCircle, Navigation, Clock, XCircle, Phone } from 'lucide-react';

// Re-export default list for backwards compatibility
export const DROVA_AGENCIES: AgencyMarker[] = DEFAULT_DROVA_AGENCIES;

interface GoogleMapsViewProps {
  onSelectAgency?: (agency: AgencyMarker) => void;
}

export const GoogleMapsView: React.FC<GoogleMapsViewProps> = ({ onSelectAgency }) => {
  const { language } = useLanguage();
  const { agencies, settings } = useSiteContent();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [apiKey, setApiKey] = useState<string>(() => {
    return (
      (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY ||
      localStorage.getItem('drova_google_maps_api_key') ||
      ''
    );
  });
  const [inputKey, setInputKey] = useState('');
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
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

  // Load Google Maps script when API key is provided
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
      console.warn('Google Maps script failed to load. Check API key.');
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
        styles: [
          { elementType: 'geometry', stylers: [{ color: '#242f3e' }] },
          { elementType: 'labels.text.stroke', stylers: [{ color: '#242f3e' }] },
          { elementType: 'labels.text.fill', stylers: [{ color: '#746855' }] },
          {
            featureType: 'road',
            elementType: 'geometry',
            stylers: [{ color: '#38414e' }],
          },
          {
            featureType: 'water',
            elementType: 'geometry',
            stylers: [{ color: '#17263c' }],
          },
        ],
      });

      // Add live DROVA markers safely (DOM construction avoids HTML injection)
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
          linkEl.textContent = 'Ouvrir sur Google Maps';
          container.appendChild(linkEl);
        }

        const infoWindow = new google.maps.InfoWindow({
          content: container,
        });

        marker.addListener('click', () => {
          infoWindow.open(map, marker);
          setSelectedAgency(agency);
          if (onSelectAgency) onSelectAgency(agency);
        });
      });

      setIsMapLoaded(true);
    } catch (e) {
      console.error('Error initializing Google Map', e);
    }
  };

  const handleSaveApiKey = () => {
    if (!inputKey.trim()) return;
    localStorage.setItem('drova_google_maps_api_key', inputKey.trim());
    setApiKey(inputKey.trim());
    setShowKeyModal(false);
  };

  const filteredAgencies =
    filterWilaya === 'ALL'
      ? agencies
      : agencies.filter((a) => a.wilayaCode === filterWilaya);

  const openCount = agencies.filter((a) => a.status === 'OPEN').length;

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
              Google Maps Platform · DROVA Live Hubs
            </h4>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {apiKey
              ? 'Connecté à Google Maps API · Réseau d\'agences en temps réel'
              : 'جاهز للربط مع Google Maps API · Ready to connect your API Key'}
          </p>
        </div>

        {/* API Key Connect Button */}
        <button
          onClick={() => setShowKeyModal(true)}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-neutral-200 hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 border border-neutral-300 dark:border-white/10 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Key className="w-3.5 h-3.5 text-[#FF0000]" />
          <span>{apiKey ? 'Modifier la clé Google Maps API' : 'إدخال / ربط API Google'}</span>
        </button>
      </div>

      {/* Main Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[460px]">
        {/* Map View / Fallback Preview (7 cols) */}
        <div className="lg:col-span-7 relative bg-neutral-900 min-h-[380px] flex items-center justify-center overflow-hidden">
          {apiKey ? (
            <div ref={mapContainerRef} className="absolute inset-0 w-full h-full" />
          ) : (
            <div className="absolute inset-0 bg-[#0B0F19] flex flex-col items-center justify-center p-6 text-center">
              <div className="absolute inset-0 bg-grid-pattern opacity-30 pointer-events-none" />

              <div className="relative z-10 max-w-md mx-auto space-y-4">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FF0000]/10 border border-[#FF0000]/30 flex items-center justify-center text-[#FF0000] shadow-lg shadow-[#FF0000]/10">
                  <MapPin className="w-7 h-7" />
                </div>

                <div>
                  <h5 className="text-base font-bold text-white">
                    جاهز للتفعيل الفوري عبر Google Maps API
                  </h5>
                  <p className="text-xs text-neutral-400 mt-1.5 leading-relaxed">
                    منصة الخرائط مهيأة برمجياً بجميع إحداثيات ومراكز ومكاتب دروفا إكسبرس المدارة من لوحة التحكم. بمجرد إدخال مفتاح API سيعمل العرض التفاعلي المباشر.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <button
                    onClick={() => setShowKeyModal(true)}
                    className="px-4 py-2 text-xs font-bold text-white bg-[#FF0000] hover:bg-[#e00000] rounded-lg shadow-md transition-all cursor-pointer flex items-center gap-2"
                  >
                    <Key className="w-4 h-4" />
                    <span>تفعيل Google Maps API الآن</span>
                  </button>
                </div>

                <div className="pt-3 flex items-center justify-center gap-6 text-xs text-neutral-400 border-t border-white/10">
                  <span>{openCount} مكتب نشط</span>
                  <span>·</span>
                  <span>{settings.NUMBER_OF_WILAYAS || '35+'} ولاية مغطاة</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Agency Directory List (5 cols) */}
        <div className="lg:col-span-5 flex flex-col bg-white dark:bg-[#121212] border-t lg:border-t-0 lg:border-l border-neutral-200 dark:border-white/10">
          <div className="p-3.5 bg-neutral-100 dark:bg-[#181818] border-b border-neutral-200 dark:border-white/10 flex items-center justify-between text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            <span>مكاتب ومراكز DROVA Express</span>
            <span className="text-[#FF0000] font-mono">{agencies.length} مكتب</span>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[400px] p-2 space-y-2">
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
                  className={`p-3 rounded-xl border transition-all cursor-pointer text-left ${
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
                        {language === 'ar' ? 'الموقع قريباً' : 'Lien bientôt'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Modal to input or change Google Maps API Key */}
      {showKeyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#181818] border border-neutral-200 dark:border-white/15 rounded-2xl p-6 max-w-md w-full shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-xl bg-[#FF0000]/10 text-[#FF0000]">
                <Key className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-bold text-neutral-900 dark:text-white">
                  ربط مفتاح Google Maps API
                </h4>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Google Maps JavaScript Platform Key
                </p>
              </div>
            </div>

            <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed mb-4">
              أدخل مفتاح Google Maps API الخاص بك لتفعيل الخريطة التفاعلية وعرض جميع المكاتب ومسارات التوصيل بالخريطة الحية.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                  Google Maps API Key:
                </label>
                <input
                  type="text"
                  value={inputKey}
                  onChange={(e) => setInputKey(e.target.value)}
                  placeholder="AIzaSy..."
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg bg-neutral-100 dark:bg-black/50 border border-neutral-300 dark:border-white/20 text-neutral-900 dark:text-white focus:outline-none focus:border-[#FF0000]"
                />
              </div>

              {apiKey && (
                <div className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>المفتاح الحالي مفعل ومحفوظ في المتصفح</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowKeyModal(false)}
                  className="px-4 py-2 text-xs font-medium rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={handleSaveApiKey}
                  className="px-4 py-2 text-xs font-bold text-white bg-[#FF0000] hover:bg-[#e00000] rounded-lg transition-colors cursor-pointer"
                >
                  حفظ وتفعيل
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
