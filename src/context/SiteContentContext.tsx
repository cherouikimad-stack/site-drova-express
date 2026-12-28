import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ALGERIA_WILAYAS, WilayaData, WilayaStatus } from '../config/coverage.ts';
import { AgencyMarker, DEFAULT_DROVA_AGENCIES, normalizeAgencyList } from '../config/agencies.ts';
import { DEFAULT_TARIFFS, TariffZoneConfig } from '../config/tariffs.ts';

export const DEFAULT_PUBLIC_SETTINGS: Record<string, string> = {
  NUMBER_OF_WILAYAS: '35+',
  NUMBER_OF_AGENCIES: '15',
  NUMBER_OF_SHIPMENTS: '5000+',
  NUMBER_OF_PARTNERS: '600+',
  SUPPORT_PHONE: '0564 91 34 40 / 0564 91 34 41 / 0564 91 34 42 / 0564 91 34 43 / 0564 91 34 44',
  WHATSAPP_SUPPORT: '+213 564 91 34 40',
  SUPPORT_EMAIL: 'contact@drovaexpress.com',
  RECLAMATION_EMAIL: 'reclamation@drovaexpress.com',
  RECLAMATION_PHONE_EAST: '0564 91 34 38',
  RECLAMATION_PHONE_CENTER_SOUTH: '0564 91 34 41',
  RECLAMATION_PHONE_WEST: '0564 91 34 43',
  HEADQUARTERS: 'Aflou city zahi ben Aissa',
  WORKING_HOURS: 'Du Samedi au Jeudi : 08h30 – 17h00',
  HERO_HUB_AR: 'المحور الرئيسي: أفلو (03)',
  HERO_HUB_FR: 'AXE CENTRAL: AFLOU (03)',
  HERO_ORIGIN_AR: 'أفلو',
  HERO_ORIGIN_FR: 'AFLOU',
  HERO_ROUTES_AR: 'الجزائر · المسيلة · تلمسان',
  HERO_ROUTES_FR: "ALGER · M'SILA · TLEMCEN",
  HERO_BADGE_AR: 'نقل وطني سريع',
  HERO_BADGE_FR: 'TRANSIT NATIONAL RAPIDE',
  HERO_SLA: 'LIVRAISON 24-48H',
  SOCIAL_FACEBOOK: 'https://facebook.com/drovaexpress',
  SOCIAL_INSTAGRAM: 'https://instagram.com/drovaexpress',
  SOCIAL_LINKEDIN: 'https://linkedin.com/company/drovaexpress',
  SOCIAL_TIKTOK: 'https://tiktok.com/@drovaexpress',
  ECOTRACK_BASE_URL: 'https://suivi.ecotrack.dz/fr/track/497/',
  SEO_TITLE: 'DROVA Express – Nothing is far away | شركة توصيل الطرود واللوجستيك في الجزائر',
  SEO_DESCRIPTION: 'حلول التوصيل السريع واللوجستيك الذكي للتجارة الإلكترونية والشركات عبر كافة ولايات الجزائر. الدفع عند الاستلام COD، تتبع فوري للطرود، وشبكة وكالات موثوقة. لا شيء بعيد.',
  FOOTER_DESC_AR: 'شركة جزائرية متخصصة في خدمات الشحن السريع واللوجستيك الذكي لمتاجر التجارة الإلكترونية والمؤسسات. حلول دفع عند الاستلام موثوقة وشبكة توزيع وطنية.',
  FOOTER_DESC_FR: 'Société algérienne spécialisée dans la livraison express et la logistique intelligente pour le e-commerce et les entreprises.',
  PROMO_BANNER_ENABLED: 'false',
  PROMO_BANNER_TEXT_AR: '',
  PROMO_BANNER_TEXT_FR: '',
};

interface CoverageRow {
  code: string;
  nameAr?: string;
  nameFr?: string;
  status?: string;
  agenciesCount?: number | null;
  homeDelivery?: boolean | null;
  stopDesk?: boolean | null;
}

function isWilayaStatus(value: unknown): value is WilayaStatus {
  return value === 'ACTIVE' || value === 'COMING_SOON' || value === 'INACTIVE';
}

export function mergeCoverageWithDefaults(rows: CoverageRow[]): WilayaData[] {
  const map = new Map<string, CoverageRow>();
  for (const row of rows) {
    if (row && row.code) {
      map.set(String(row.code).padStart(2, '0'), row);
    }
  }
  return ALGERIA_WILAYAS.map((base) => {
    const ov = map.get(base.code);
    if (!ov) return base;
    return {
      ...base,
      nameAr: ov.nameAr || base.nameAr,
      nameFr: ov.nameFr || base.nameFr,
      status: isWilayaStatus(ov.status) ? ov.status : base.status,
      agencies: ov.agenciesCount ?? base.agencies,
      homeDelivery: ov.homeDelivery ?? base.homeDelivery,
      stopDesk: ov.stopDesk ?? base.stopDesk,
    };
  });
}

interface SiteContentContextValue {
  settings: Record<string, string>;
  agencies: AgencyMarker[];
  wilayas: WilayaData[];
  tariffs: TariffZoneConfig;
  isLoaded: boolean;
  refreshSiteContent: () => Promise<void>;
  updateSettingsLocal: (patch: Record<string, string>) => void;
  setAgenciesLocal: (list: AgencyMarker[]) => void;
  setWilayasLocal: (list: WilayaData[]) => void;
  setTariffsLocal: (next: TariffZoneConfig) => void;
}

const SiteContentContext = createContext<SiteContentContextValue>({
  settings: DEFAULT_PUBLIC_SETTINGS,
  agencies: DEFAULT_DROVA_AGENCIES,
  wilayas: ALGERIA_WILAYAS,
  tariffs: DEFAULT_TARIFFS,
  isLoaded: false,
  refreshSiteContent: async () => {},
  updateSettingsLocal: () => {},
  setAgenciesLocal: () => {},
  setWilayasLocal: () => {},
  setTariffsLocal: () => {},
});

export const SiteContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<Record<string, string>>(DEFAULT_PUBLIC_SETTINGS);
  const [agencies, setAgencies] = useState<AgencyMarker[]>(DEFAULT_DROVA_AGENCIES);
  const [wilayas, setWilayas] = useState<WilayaData[]>(ALGERIA_WILAYAS);
  const [tariffs, setTariffs] = useState<TariffZoneConfig>(DEFAULT_TARIFFS);
  const [isLoaded, setIsLoaded] = useState(false);

  const notifyOtherTabs = useCallback(() => {
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const channel = new BroadcastChannel('drova_site_content_sync');
        channel.postMessage({ type: 'refresh', ts: Date.now() });
        channel.close();
      }
    } catch {
      // BroadcastChannel unsupported
    }
    try {
      localStorage.setItem('drova_site_content_updated_at', String(Date.now()));
    } catch {
      // storage blocked
    }
  }, []);

  const refreshSiteContent = useCallback(async () => {
    try {
      const [settingsRes, agenciesRes, coverageRes, tariffsRes] = await Promise.all([
        fetch('/api/settings', { cache: 'no-store' }),
        fetch('/api/agencies', { cache: 'no-store' }),
        fetch('/api/coverage', { cache: 'no-store' }),
        fetch('/api/tariffs', { cache: 'no-store' }),
      ]);

      if (settingsRes.ok) {
        const data = await settingsRes.json();
        if (data && typeof data === 'object') {
          setSettings((prev) => ({ ...prev, ...data }));
        }
      }

      if (agenciesRes.ok) {
        const data = await agenciesRes.json();
        if (Array.isArray(data)) {
          setAgencies(normalizeAgencyList(data));
        }
      }

      if (coverageRes.ok) {
        const data = await coverageRes.json();
        if (Array.isArray(data)) {
          setWilayas(mergeCoverageWithDefaults(data));
        }
      }

      if (tariffsRes.ok) {
        const data = await tariffsRes.json();
        if (data && typeof data === 'object') {
          setTariffs((prev) => ({ ...prev, ...data }));
        }
      }
    } catch (err) {
      console.warn('Site content refresh skipped; using current values.', err);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    refreshSiteContent();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void refreshSiteContent();
      }
    };
    const handleFocus = () => {
      void refreshSiteContent();
    };
    const handleStorage = (event: StorageEvent) => {
      if (event.key === 'drova_site_content_updated_at') {
        void refreshSiteContent();
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('storage', handleStorage);

    let channel: BroadcastChannel | null = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel('drova_site_content_sync');
        channel.onmessage = () => {
          void refreshSiteContent();
        };
      }
    } catch {
      channel = null;
    }

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('storage', handleStorage);
      channel?.close();
    };
  }, [refreshSiteContent]);

  // Apply admin-configured SEO title & meta description live
  useEffect(() => {
    if (settings.SEO_TITLE && settings.SEO_TITLE.trim()) {
      document.title = settings.SEO_TITLE.trim();
    }
    if (settings.SEO_DESCRIPTION && settings.SEO_DESCRIPTION.trim()) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute('content', settings.SEO_DESCRIPTION.trim());
      }
    }
  }, [settings.SEO_TITLE, settings.SEO_DESCRIPTION]);

  const updateSettingsLocal = useCallback((patch: Record<string, string>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    notifyOtherTabs();
  }, [notifyOtherTabs]);

  const setAgenciesLocal = useCallback((list: AgencyMarker[]) => {
    setAgencies(normalizeAgencyList(list));
    notifyOtherTabs();
  }, [notifyOtherTabs]);

  const setWilayasLocal = useCallback((list: WilayaData[]) => {
    setWilayas(list);
    notifyOtherTabs();
  }, [notifyOtherTabs]);

  const setTariffsLocal = useCallback((next: TariffZoneConfig) => {
    setTariffs(next);
    notifyOtherTabs();
  }, [notifyOtherTabs]);

  return (
    <SiteContentContext.Provider
      value={{
        settings,
        agencies,
        wilayas,
        tariffs,
        isLoaded,
        refreshSiteContent,
        updateSettingsLocal,
        setAgenciesLocal,
        setWilayasLocal,
        setTariffsLocal,
      }}
    >
      {children}
    </SiteContentContext.Provider>
  );
};

export function useSiteContent() {
  return useContext(SiteContentContext);
}
