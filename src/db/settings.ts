import { db } from './index.ts';
import { websiteSettings } from './schema.ts';
import {
  AgencyMarker,
  DEFAULT_DROVA_AGENCIES,
  normalizeAgencyList,
} from '../config/agencies.ts';
import { DEFAULT_TARIFFS, TariffZoneConfig } from '../config/tariffs.ts';

export const AGENCIES_SETTING_KEY = 'AGENCIES_JSON';
export const TARIFFS_SETTING_KEY = 'TARIFFS_JSON';

export const DEFAULT_WEBSITE_SETTINGS: Record<string, string> = {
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

let hasLoggedSettingsFallback = false;

export async function getWebsiteSettings(): Promise<Record<string, string>> {
  try {
    const list = await db.select().from(websiteSettings);
    const map: Record<string, string> = { ...DEFAULT_WEBSITE_SETTINGS };
    for (const item of list) {
      map[item.key] = item.value;
    }
    hasLoggedSettingsFallback = false;
    return map;
  } catch {
    if (!hasLoggedSettingsFallback) {
      hasLoggedSettingsFallback = true;
      console.info('Using default website settings while SQL database is paused.');
    }
    return { ...DEFAULT_WEBSITE_SETTINGS };
  }
}

export async function updateWebsiteSetting(key: string, value: string, description?: string) {
  try {
    const updated = await db
      .insert(websiteSettings)
      .values({
        key,
        value,
        description,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: websiteSettings.key,
        set: {
          value,
          ...(description ? { description } : {}),
          updatedAt: new Date(),
        },
      })
      .returning();

    return updated[0];
  } catch (error) {
    console.error(`Database update failed for setting ${key}.`);
    throw new Error('Database update failed for setting', { cause: error });
  }
}

export async function updateWebsiteSettingsBulk(entries: Array<{ key: string; value: string }>) {
  try {
    return await db.transaction(async (tx) => {
      const results = [];
      for (const entry of entries) {
        const updated = await tx
          .insert(websiteSettings)
          .values({
            key: entry.key,
            value: entry.value,
            updatedAt: new Date(),
          })
          .onConflictDoUpdate({
            target: websiteSettings.key,
            set: {
              value: entry.value,
              updatedAt: new Date(),
            },
          })
          .returning();
        results.push(updated[0]);
      }
      return results;
    });
  } catch (error) {
    console.error('Database bulk settings transaction failed.');
    throw new Error('Database bulk settings update failed', { cause: error });
  }
}

export async function getAgencies(): Promise<AgencyMarker[]> {
  try {
    const settings = await getWebsiteSettings();
    const raw = settings[AGENCIES_SETTING_KEY];
    if (!raw) {
      return [...DEFAULT_DROVA_AGENCIES];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [...DEFAULT_DROVA_AGENCIES];
    }
    return normalizeAgencyList(parsed);
  } catch {
    return [...DEFAULT_DROVA_AGENCIES];
  }
}

export async function saveAgencies(agencies: AgencyMarker[]): Promise<AgencyMarker[]> {
  const normalized = normalizeAgencyList(agencies);
  await updateWebsiteSetting(
    AGENCIES_SETTING_KEY,
    JSON.stringify(normalized),
    'Official DROVA Express offices, status, and map pins'
  );
  return normalized;
}

export function normalizeTariffs(raw: unknown): TariffZoneConfig {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_TARIFFS };
  const obj = raw as Record<string, unknown>;
  const pickNumber = (key: keyof TariffZoneConfig, min = 0, max = 1000000): number => {
    const val = Number(obj[key]);
    if (!Number.isFinite(val)) return DEFAULT_TARIFFS[key];
    return Math.min(max, Math.max(min, val));
  };
  return {
    intraWilaya: pickNumber('intraWilaya'),
    capitalToNorth: pickNumber('capitalToNorth'),
    capitalToEastWest: pickNumber('capitalToEastWest'),
    interWilayas: pickNumber('interWilayas'),
    sudNear: pickNumber('sudNear'),
    grandSud: pickNumber('grandSud'),
    stopDeskDiscount: pickNumber('stopDeskDiscount'),
    extraKgPrice: pickNumber('extraKgPrice'),
    codFreeThreshold: pickNumber('codFreeThreshold'),
    codPercentageFee: pickNumber('codPercentageFee', 0, 1),
  };
}

export async function getTariffs(): Promise<TariffZoneConfig> {
  try {
    const settings = await getWebsiteSettings();
    const raw = settings[TARIFFS_SETTING_KEY];
    if (!raw) return { ...DEFAULT_TARIFFS };
    return normalizeTariffs(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_TARIFFS };
  }
}

export async function saveTariffs(tariffs: TariffZoneConfig): Promise<TariffZoneConfig> {
  const normalized = normalizeTariffs(tariffs);
  await updateWebsiteSetting(
    TARIFFS_SETTING_KEY,
    JSON.stringify(normalized),
    'Official DROVA Express delivery tariff matrix'
  );
  return normalized;
}
