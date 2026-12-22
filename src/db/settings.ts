import { db } from './index.ts';
import { websiteSettings } from './schema.ts';
import { eq } from 'drizzle-orm';

export const DEFAULT_WEBSITE_SETTINGS: Record<string, string> = {
  NUMBER_OF_WILAYAS: '35+',
  NUMBER_OF_AGENCIES: '15',
  NUMBER_OF_SHIPMENTS: '5000+',
  NUMBER_OF_PARTNERS: '600+',
  SUPPORT_PHONE: '0564 91 34 40 / 0564 91 34 41 / 0564 91 34 42 / 0564 91 34 43 / 0564 91 34 44',
  SUPPORT_EMAIL: 'contact@drovaexpress.com',
  HEADQUARTERS: 'Aflou city zahi ben Aissa',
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
    const updated = await db.insert(websiteSettings)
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
