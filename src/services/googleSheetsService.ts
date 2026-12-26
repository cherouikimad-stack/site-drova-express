export interface SheetApplicationRecord {
  id: number;
  storeName: string;
  contactPerson: string;
  phone: string;
  whatsapp?: string;
  wilaya: string;
  commune: string;
  businessType: string;
  productCategory: string;
  estimatedDailyParcels: number;
  currentDeliveryCompany?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  websiteUrl?: string;
  notes?: string;
  status: string;
  adminNotes?: string;
  createdAt: string;
}

export interface SheetContactRecord {
  id: number;
  name: string;
  phone: string;
  email?: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

export interface SpreadsheetMeta {
  spreadsheetId: string;
  title: string;
  spreadsheetUrl: string;
  tabs: Array<{ sheetId: number; title: string }>;
}

export class SheetsAuthError extends Error {
  constructor(message = 'انتهت صلاحية جلسة Google Sheets. يرجى إعادة تسجيل الدخول.') {
    super(message);
    this.name = 'SheetsAuthError';
  }
}

const SHEETS_API_BASE = 'https://sheets.googleapis.com/v4/spreadsheets';
const APPLICATIONS_TAB = 'Candidatures';
const CONTACTS_TAB = 'Contacts';

function sanitizeCellValue(value: unknown): string | number {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number') return Number.isFinite(value) ? value : '';
  const str = String(value);
  // Protect against spreadsheet formula injection and keep +213 phone numbers as literal text
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

function formatDate(iso: string): string {
  if (!iso) return '';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toISOString().replace('T', ' ').slice(0, 19);
}

export function isPublishedSheetUrl(input: string): boolean {
  return /docs\.google\.com\/spreadsheets\/d\/e\/[a-zA-Z0-9_-]+/i.test(input);
}

export function extractPublishedEmbedUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const match = trimmed.match(
    /https:\/\/docs\.google\.com\/spreadsheets\/d\/e\/[a-zA-Z0-9_-]+\/pubhtml[^"'\s>]*/i
  );
  if (!match?.[0]) return null;
  const decoded = match[0].replace(/&amp;/g, '&');
  try {
    const parsed = new URL(decoded);
    if (
      parsed.protocol !== 'https:' ||
      parsed.hostname !== 'docs.google.com' ||
      !parsed.pathname.startsWith('/spreadsheets/d/e/')
    ) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function extractSpreadsheetId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  // Published "pubhtml" links (d/e/2PACX-...) are read-only and cannot be written to via Sheets API
  if (isPublishedSheetUrl(trimmed)) return null;
  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]{10,})/);
  if (urlMatch?.[1]) return urlMatch[1];
  if (/^[a-zA-Z0-9_-]{20,}$/.test(trimmed)) return trimmed;
  return null;
}

async function sheetsFetch<T>(url: string, accessToken: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });

  if (response.status === 401 || response.status === 403) {
    if (response.status === 401) {
      throw new SheetsAuthError();
    }
    const text = await response.text();
    let msg = 'ليس لديك صلاحية للوصول إلى هذا الجدول أو لم يتم تفعيل Google Sheets API.';
    try {
      const parsed = JSON.parse(text);
      if (parsed?.error?.message) msg = parsed.error.message;
    } catch {
      // keep fallback message
    }
    throw new Error(msg);
  }

  const rawText = await response.text();
  if (!response.ok) {
    let msg = `خطأ في Google Sheets API (${response.status})`;
    try {
      const parsed = JSON.parse(rawText);
      if (parsed?.error?.message) msg = parsed.error.message;
    } catch {
      // keep fallback message
    }
    throw new Error(msg);
  }

  return rawText ? (JSON.parse(rawText) as T) : ({} as T);
}

export async function getSpreadsheetMeta(
  accessToken: string,
  spreadsheetId: string
): Promise<SpreadsheetMeta> {
  const fields = 'spreadsheetId,spreadsheetUrl,properties.title,sheets.properties(sheetId,title)';
  const data = await sheetsFetch<{
    spreadsheetId: string;
    spreadsheetUrl?: string;
    properties?: { title?: string };
    sheets?: Array<{ properties?: { sheetId?: number; title?: string } }>;
  }>(`${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}?fields=${encodeURIComponent(fields)}`, accessToken);

  return {
    spreadsheetId: data.spreadsheetId,
    title: data.properties?.title || 'DROVA Express Sheet',
    spreadsheetUrl: data.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${data.spreadsheetId}/edit`,
    tabs: (data.sheets || [])
      .map((s) => ({
        sheetId: s.properties?.sheetId ?? 0,
        title: s.properties?.title || '',
      }))
      .filter((t) => t.title.length > 0),
  };
}

export interface DriveSpreadsheetItem {
  id: string;
  name: string;
  modifiedTime?: string;
  webViewLink?: string;
}

export async function listUserSpreadsheets(
  accessToken: string,
  searchName = ''
): Promise<DriveSpreadsheetItem[]> {
  const safeSearch = searchName.replace(/['\\]/g, '').trim();
  const clauses = [
    "mimeType = 'application/vnd.google-apps.spreadsheet'",
    'trashed = false',
  ];
  if (safeSearch) {
    clauses.push(`name contains '${safeSearch}'`);
  }

  const params = new URLSearchParams({
    q: clauses.join(' and '),
    fields: 'files(id,name,modifiedTime,webViewLink)',
    orderBy: 'modifiedTime desc',
    pageSize: '30',
    supportsAllDrives: 'true',
    includeItemsFromAllDrives: 'true',
  });

  const data = await sheetsFetch<{ files?: DriveSpreadsheetItem[] }>(
    `https://www.googleapis.com/drive/v3/files?${params.toString()}`,
    accessToken
  );

  return data.files || [];
}

export async function createDrovaSpreadsheet(
  accessToken: string,
  title = 'DROVA Express - Inscriptions & Contacts'
): Promise<SpreadsheetMeta> {
  const created = await sheetsFetch<{
    spreadsheetId: string;
    spreadsheetUrl: string;
    properties?: { title?: string };
    sheets?: Array<{ properties?: { sheetId?: number; title?: string } }>;
  }>(SHEETS_API_BASE, accessToken, {
    method: 'POST',
    body: JSON.stringify({
      properties: { title },
      sheets: [
        {
          properties: {
            title: APPLICATIONS_TAB,
            gridProperties: { frozenRowCount: 1 },
          },
        },
        {
          properties: {
            title: CONTACTS_TAB,
            gridProperties: { frozenRowCount: 1 },
          },
        },
      ],
    }),
  });

  const tabs = (created.sheets || []).map((s) => ({
    sheetId: s.properties?.sheetId ?? 0,
    title: s.properties?.title || '',
  }));

  // Style header rows on both newly created tabs
  const formatRequests = tabs.map((tab) => ({
    repeatCell: {
      range: {
        sheetId: tab.sheetId,
        startRowIndex: 0,
        endRowIndex: 1,
      },
      cell: {
        userEnteredFormat: {
          backgroundColor: { red: 0.05, green: 0.05, blue: 0.05 },
          textFormat: {
            foregroundColor: { red: 1, green: 1, blue: 1 },
            bold: true,
          },
        },
      },
      fields: 'userEnteredFormat(backgroundColor,textFormat)',
    },
  }));

  if (formatRequests.length > 0) {
    await sheetsFetch(`${SHEETS_API_BASE}/${encodeURIComponent(created.spreadsheetId)}:batchUpdate`, accessToken, {
      method: 'POST',
      body: JSON.stringify({ requests: formatRequests }),
    });
  }

  return {
    spreadsheetId: created.spreadsheetId,
    title: created.properties?.title || title,
    spreadsheetUrl: created.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${created.spreadsheetId}/edit`,
    tabs,
  };
}

async function ensureRequiredTabs(
  accessToken: string,
  meta: SpreadsheetMeta
): Promise<SpreadsheetMeta> {
  const existingTitles = new Set(meta.tabs.map((t) => t.title));
  const missingTitles = [APPLICATIONS_TAB, CONTACTS_TAB].filter((name) => !existingTitles.has(name));

  if (missingTitles.length === 0) return meta;

  await sheetsFetch(`${SHEETS_API_BASE}/${encodeURIComponent(meta.spreadsheetId)}:batchUpdate`, accessToken, {
    method: 'POST',
    body: JSON.stringify({
      requests: missingTitles.map((title) => ({
        addSheet: {
          properties: {
            title,
            gridProperties: { frozenRowCount: 1 },
          },
        },
      })),
    }),
  });

  return getSpreadsheetMeta(accessToken, meta.spreadsheetId);
}

export async function syncDrovaDataToSheet(
  accessToken: string,
  spreadsheetId: string,
  applications: SheetApplicationRecord[],
  contacts: SheetContactRecord[]
): Promise<{
  meta: SpreadsheetMeta;
  applicationsCount: number;
  contactsCount: number;
  syncedAt: string;
}> {
  const initialMeta = await getSpreadsheetMeta(accessToken, spreadsheetId);
  const meta = await ensureRequiredTabs(accessToken, initialMeta);

  const applicationHeaders = [
    'ID',
    'Boutique',
    'Responsable',
    'Téléphone',
    'WhatsApp',
    'Wilaya',
    'Commune',
    'Type Activité',
    'Catégorie',
    'Colis / Jour',
    'Statut',
    'Facebook',
    'Instagram',
    'Site Web',
    'Notes Merchant',
    'Notes Admin',
    'Date Soumission',
  ];

  const applicationRows = applications.map((app) => [
    sanitizeCellValue(app.id),
    sanitizeCellValue(app.storeName),
    sanitizeCellValue(app.contactPerson),
    sanitizeCellValue(app.phone),
    sanitizeCellValue(app.whatsapp),
    sanitizeCellValue(app.wilaya),
    sanitizeCellValue(app.commune),
    sanitizeCellValue(app.businessType),
    sanitizeCellValue(app.productCategory),
    sanitizeCellValue(app.estimatedDailyParcels),
    sanitizeCellValue(app.status),
    sanitizeCellValue(app.facebookUrl),
    sanitizeCellValue(app.instagramUrl),
    sanitizeCellValue(app.websiteUrl),
    sanitizeCellValue(app.notes),
    sanitizeCellValue(app.adminNotes),
    sanitizeCellValue(formatDate(app.createdAt)),
  ]);

  const contactHeaders = [
    'ID',
    'Nom',
    'Téléphone',
    'Email',
    'Sujet',
    'Message',
    'Statut',
    'Date Soumission',
  ];

  const contactRows = contacts.map((c) => [
    sanitizeCellValue(c.id),
    sanitizeCellValue(c.name),
    sanitizeCellValue(c.phone),
    sanitizeCellValue(c.email),
    sanitizeCellValue(c.subject),
    sanitizeCellValue(c.message),
    sanitizeCellValue(c.status),
    sanitizeCellValue(formatDate(c.createdAt)),
  ]);

  // Clear existing contents of both target tabs before writing fresh data
  await sheetsFetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(meta.spreadsheetId)}/values:batchClear`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        ranges: [`'${APPLICATIONS_TAB}'!A:Z`, `'${CONTACTS_TAB}'!A:Z`],
      }),
    }
  );

  // Batch update both tabs atomically in one call
  await sheetsFetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(meta.spreadsheetId)}/values:batchUpdate`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: [
          {
            range: `'${APPLICATIONS_TAB}'!A1`,
            values: [applicationHeaders, ...applicationRows],
          },
          {
            range: `'${CONTACTS_TAB}'!A1`,
            values: [contactHeaders, ...contactRows],
          },
        ],
      }),
    }
  );

  return {
    meta,
    applicationsCount: applications.length,
    contactsCount: contacts.length,
    syncedAt: new Date().toISOString(),
  };
}
