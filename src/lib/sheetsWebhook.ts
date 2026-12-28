import { getWebsiteSettings } from '../db/settings.ts';

export const SHEETS_WEBHOOK_SETTING_KEY = 'GOOGLE_SHEET_WEBHOOK_URL';
export const SHEETS_WEBHOOK_SECRET_KEY = 'GOOGLE_SHEET_WEBHOOK_SECRET';

const ALLOWED_WEBHOOK_HOSTS = new Set([
  'script.google.com',
  'script.googleusercontent.com',
]);

export function isValidSheetsWebhookUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    if (!ALLOWED_WEBHOOK_HOSTS.has(parsed.hostname.toLowerCase())) return false;
    if (parsed.hostname.toLowerCase() === 'script.google.com' && !parsed.pathname.includes('/macros/s/')) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function sanitizeSheetCell(value: unknown): string | number {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number') return Number.isFinite(value) ? value : '';
  const str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

function formatTimestamp(value?: Date | string | null): string {
  if (!value) return new Date().toISOString().replace('T', ' ').slice(0, 19);
  const parsed = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(parsed.getTime())) return String(value);
  return parsed.toISOString().replace('T', ' ').slice(0, 19);
}

async function getWebhookConfig(): Promise<{ url: string; secret: string } | null> {
  try {
    const settings = await getWebsiteSettings();
    const url = (settings[SHEETS_WEBHOOK_SETTING_KEY] || process.env.GOOGLE_SHEET_WEBHOOK_URL || '').trim();
    const secret = (settings[SHEETS_WEBHOOK_SECRET_KEY] || process.env.GOOGLE_SHEET_WEBHOOK_SECRET || '').trim();
    if (!url || !isValidSheetsWebhookUrl(url)) {
      return null;
    }
    return { url, secret };
  } catch {
    const envUrl = (process.env.GOOGLE_SHEET_WEBHOOK_URL || '').trim();
    const envSecret = (process.env.GOOGLE_SHEET_WEBHOOK_SECRET || '').trim();
    if (!envUrl || !isValidSheetsWebhookUrl(envUrl)) {
      return null;
    }
    return { url: envUrl, secret: envSecret };
  }
}

async function postToSheetsWebhook(
  config: { url: string; secret: string },
  payload: Record<string, unknown>
): Promise<{ ok: boolean; status?: number; message?: string }> {
  try {
    const body = config.secret ? { ...payload, secret: config.secret } : payload;
    const response = await fetch(config.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      redirect: 'follow',
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      return { ok: false, status: response.status, message: `HTTP ${response.status}` };
    }
    return { ok: true, status: response.status };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export interface SheetWebhookApplication {
  id: number;
  storeName: string;
  contactPerson: string;
  phone: string;
  whatsapp?: string | null;
  wilaya: string;
  commune: string;
  businessType: string;
  productCategory: string;
  estimatedDailyParcels: number;
  currentDeliveryCompany?: string | null;
  facebookUrl?: string | null;
  instagramUrl?: string | null;
  websiteUrl?: string | null;
  notes?: string | null;
  status: string;
  createdAt?: Date | string | null;
}

export interface SheetWebhookContact {
  id: number;
  name: string;
  phone: string;
  email?: string | null;
  subject: string;
  message: string;
  status: string;
  createdAt?: Date | string | null;
}

export async function appendApplicationToGoogleSheet(app: SheetWebhookApplication): Promise<boolean> {
  const config = await getWebhookConfig();
  if (!config) return false;

  const result = await postToSheetsWebhook(config, {
    type: 'application',
    row: [
      app.id,
      sanitizeSheetCell(app.storeName),
      sanitizeSheetCell(app.contactPerson),
      sanitizeSheetCell(app.phone),
      sanitizeSheetCell(app.whatsapp || ''),
      sanitizeSheetCell(app.wilaya),
      sanitizeSheetCell(app.commune),
      sanitizeSheetCell(app.businessType),
      sanitizeSheetCell(app.productCategory),
      sanitizeSheetCell(app.estimatedDailyParcels),
      sanitizeSheetCell(app.currentDeliveryCompany || ''),
      sanitizeSheetCell(app.facebookUrl || ''),
      sanitizeSheetCell(app.instagramUrl || ''),
      sanitizeSheetCell(app.websiteUrl || ''),
      sanitizeSheetCell(app.notes || ''),
      sanitizeSheetCell(app.status || 'NEW'),
      '',
      formatTimestamp(app.createdAt),
    ],
  });

  if (!result.ok) {
    console.error(`Google Sheets webhook failed for application #${app.id}: ${result.message || 'unknown'}`);
  }
  return result.ok;
}

export async function appendContactToGoogleSheet(msg: SheetWebhookContact): Promise<boolean> {
  const config = await getWebhookConfig();
  if (!config) return false;

  const result = await postToSheetsWebhook(config, {
    type: 'contact',
    row: [
      msg.id,
      sanitizeSheetCell(msg.name),
      sanitizeSheetCell(msg.phone),
      sanitizeSheetCell(msg.email || ''),
      sanitizeSheetCell(msg.subject),
      sanitizeSheetCell(msg.message),
      sanitizeSheetCell(msg.status || 'NEW'),
      formatTimestamp(msg.createdAt),
    ],
  });

  if (!result.ok) {
    console.error(`Google Sheets webhook failed for contact #${msg.id}: ${result.message || 'unknown'}`);
  }
  return result.ok;
}

export async function testGoogleSheetWebhook(
  explicitUrl?: string,
  explicitSecret?: string
): Promise<{ ok: boolean; status?: number; message?: string }> {
  const trimmed = (explicitUrl || '').trim();
  let config: { url: string; secret: string } | null = null;
  if (trimmed) {
    if (!isValidSheetsWebhookUrl(trimmed)) {
      return { ok: false, message: 'رابط Apps Script غير صالح (يجب أن يبدأ بـ https://script.google.com/macros/s/).' };
    }
    config = { url: trimmed, secret: (explicitSecret || '').trim() };
  } else {
    config = await getWebhookConfig();
  }

  if (!config) {
    return { ok: false, message: 'لم يتم إعداد رابط الحفظ التلقائي (GOOGLE_SHEET_WEBHOOK_URL) بعد.' };
  }

  return postToSheetsWebhook(config, {
    type: 'ping',
    timestamp: new Date().toISOString(),
  });
}
