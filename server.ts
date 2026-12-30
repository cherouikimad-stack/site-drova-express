import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import * as dotenv from 'dotenv';
import {
  createMerchantApplication,
  getMerchantApplications,
  getMerchantApplicationById,
  updateMerchantApplicationStatus,
  getMerchantApplicationsStats,
} from './src/db/applications.ts';
import {
  createContactSubmission,
  getContactSubmissions,
  updateContactStatus,
} from './src/db/contacts.ts';
import {
  getWebsiteSettings,
  updateWebsiteSetting,
  updateWebsiteSettingsBulk,
  getAgencies,
  saveAgencies,
  getTariffs,
  saveTariffs,
  AGENCIES_SETTING_KEY,
  TARIFFS_SETTING_KEY,
} from './src/db/settings.ts';
import {
  getAllCoverageWilayas,
  updateCoverageWilayaStatus,
} from './src/db/coverage.ts';
import {
  getOrCreateUser,
  listAdminUsers,
  upsertAdminUser,
  deleteAdminUserById,
} from './src/db/users.ts';
import { recordAdminAuditLog, getAdminAuditLogs } from './src/db/audit.ts';
import { createPool, closePool } from './src/db/index.ts';
import {
  requireAuth,
  AuthRequest,
  getAllowedAdminEmailsList,
  isAllowedAdminEmail,
} from './src/middleware/auth.ts';
import { adminAuth } from './src/lib/firebase-admin.ts';
import {
  sendMerchantApplicationEmail,
  sendContactSubmissionEmail,
} from './src/lib/mailer.ts';
import {
  appendApplicationToGoogleSheet,
  appendContactToGoogleSheet,
  isValidSheetsWebhookUrl,
  testGoogleSheetWebhook,
  SHEETS_WEBHOOK_SETTING_KEY,
} from './src/lib/sheetsWebhook.ts';
import {
  validateMerchantApplication,
  validateContactSubmission,
  sanitizeInput,
} from './src/utils/validation.ts';
import { ALGERIA_WILAYAS, WilayaStatus } from './src/config/coverage.ts';
import { isValidAgencyStatus, sanitizeHttpUrl } from './src/config/agencies.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number.parseInt(process.env.PORT || '3000', 10) || 3000;

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '512kb' }));

// Strict CORS allowlist (never uses wildcard '*' on authenticated endpoints)
const DEFAULT_CORS_ORIGINS = [
  'https://www.drovaexpress.com',
  'https://drovaexpress.com',
  'https://drova-express.ai.studio',
  'https://drova-express.web.app',
  'https://drova-express.firebaseapp.com',
];

function getAllowedCorsOrigins(): Set<string> {
  const raw = process.env.CORS_ALLOWED_ORIGINS;
  const origins = new Set(DEFAULT_CORS_ORIGINS);
  if (raw && raw.trim()) {
    for (const item of raw.split(',')) {
      const cleaned = item.trim().replace(/\/+$/, '');
      if (cleaned.startsWith('https://') || cleaned.startsWith('http://localhost:')) {
        origins.add(cleaned);
      }
    }
  }
  if (process.env.APP_URL) {
    origins.add(process.env.APP_URL.trim().replace(/\/+$/, ''));
  }
  return origins;
}

const allowedCorsOrigins = getAllowedCorsOrigins();

app.use('/api', (req: Request, res: Response, next: NextFunction) => {
  const origin = req.headers.origin;
  if (origin && allowedCorsOrigins.has(origin.replace(/\/+$/, ''))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,PUT,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Max-Age', '600');
  }
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  next();
});

// Security response headers (iframe-compatible: intentionally omits X-Frame-Options)
app.use((req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-site');
  if (req.path.startsWith('/api/')) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
  }
  next();
});

// Bounded in-memory rate limiting factory
function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  const rawIp = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  return (rawIp ? rawIp.split(',')[0].trim() : '') || req.socket.remoteAddress || 'unknown';
}

function createRateLimiter(maxRequests: number, windowMs: number) {
  const buckets = new Map<string, { count: number; resetTime: number }>();

  return (req: Request, res: Response, next: NextFunction) => {
    const clientIp = getClientIp(req);
    const now = Date.now();

    if (buckets.size > 5000) {
      for (const [key, value] of buckets.entries()) {
        if (now > value.resetTime) {
          buckets.delete(key);
        }
      }
    }

    const entry = buckets.get(clientIp);
    if (!entry || now > entry.resetTime) {
      buckets.set(clientIp, { count: 1, resetTime: now + windowMs });
      return next();
    }

    if (entry.count >= maxRequests) {
      return res.status(429).json({
        error: 'Trop de requêtes. Veuillez patienter un instant avant de réessayer.',
      });
    }

    entry.count += 1;
    next();
  };
}

const formRateLimiter = createRateLimiter(10, 60 * 1000);
const publicReadRateLimiter = createRateLimiter(120, 60 * 1000);
const adminRateLimiter = createRateLimiter(90, 60 * 1000);

function parsePositiveIntId(rawId: string): number | null {
  if (!/^\d+$/.test(rawId)) return null;
  const parsed = Number.parseInt(rawId, 10);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

function csvEscape(value: unknown): string {
  if (value === null || value === undefined) return '""';
  let str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

function logAdminAction(
  req: AuthRequest,
  action: string,
  targetType: string,
  summary: string,
  targetId?: string
) {
  if (!req.user?.uid || !req.user?.email) return;
  void recordAdminAuditLog({
    adminUid: req.user.uid,
    adminEmail: req.user.email,
    action,
    targetType,
    targetId,
    summary,
    ipAddress: getClientIp(req),
  });
}

// ----------------------------------------------------
// HEALTH CHECK (Cloud Run readiness / uptime monitor)
// ----------------------------------------------------
app.get('/api/health', publicReadRateLimiter, async (_req: Request, res: Response) => {
  try {
    const pool = createPool();
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch {
    res.status(503).json({ status: 'degraded', database: 'unavailable' });
  }
});

// ----------------------------------------------------
// PUBLIC WEBSITE DATA & FORM ROUTES
// ----------------------------------------------------

// Configurable website statistics & public settings
app.get('/api/settings', publicReadRateLimiter, async (_req: Request, res: Response) => {
  try {
    const settings = await getWebsiteSettings();
    const publicSettings: Record<string, string> = {};
    for (const [k, v] of Object.entries(settings)) {
      if (
        !k.startsWith('GOOGLE_SHEET_') &&
        !k.startsWith('ADMIN_') &&
        !k.startsWith('SMTP_') &&
        k !== AGENCIES_SETTING_KEY &&
        k !== TARIFFS_SETTING_KEY
      ) {
        publicSettings[k] = v;
      }
    }
    res.json(publicSettings);
  } catch {
    console.error('Failed to get settings.');
    res.status(500).json({ error: 'Failed to retrieve website settings' });
  }
});

// Public DROVA Express offices & map markers
app.get('/api/agencies', publicReadRateLimiter, async (_req: Request, res: Response) => {
  try {
    const agencies = await getAgencies();
    res.json(agencies);
  } catch {
    console.error('Failed to get agencies.');
    res.status(500).json({ error: 'Failed to retrieve agencies' });
  }
});

// Public DROVA Express shipping tariffs matrix
app.get('/api/tariffs', publicReadRateLimiter, async (_req: Request, res: Response) => {
  try {
    const tariffs = await getTariffs();
    res.json(tariffs);
  } catch {
    console.error('Failed to get tariffs.');
    res.status(500).json({ error: 'Failed to retrieve tariffs' });
  }
});

// Algerian Wilayas coverage directory
app.get('/api/coverage', publicReadRateLimiter, async (_req: Request, res: Response) => {
  try {
    const wilayas = await getAllCoverageWilayas();
    res.json(wilayas);
  } catch {
    console.error('Failed to get coverage.');
    res.status(500).json({ error: 'Failed to retrieve coverage directory' });
  }
});

// Merchant registration submission (Public)
app.post('/api/merchant-applications', formRateLimiter, async (req: Request, res: Response) => {
  try {
    const validation = validateMerchantApplication(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        error: 'Validation failed',
        errors: validation.errors,
      });
    }

    const application = await createMerchantApplication({
      storeName: sanitizeInput(req.body.storeName),
      contactPerson: sanitizeInput(req.body.contactPerson),
      phone: sanitizeInput(req.body.phone),
      whatsapp: req.body.whatsapp ? sanitizeInput(req.body.whatsapp) : undefined,
      wilaya: sanitizeInput(req.body.wilaya),
      commune: sanitizeInput(req.body.commune),
      businessType: sanitizeInput(req.body.businessType),
      productCategory: sanitizeInput(req.body.productCategory),
      estimatedDailyParcels: Number(req.body.estimatedDailyParcels),
      currentDeliveryCompany: req.body.currentDeliveryCompany ? sanitizeInput(req.body.currentDeliveryCompany) : undefined,
      facebookUrl: req.body.facebookUrl ? sanitizeInput(req.body.facebookUrl) : undefined,
      instagramUrl: req.body.instagramUrl ? sanitizeInput(req.body.instagramUrl) : undefined,
      websiteUrl: req.body.websiteUrl ? sanitizeInput(req.body.websiteUrl) : undefined,
      notes: req.body.notes ? sanitizeInput(req.body.notes) : undefined,
      privacyAccepted: Boolean(req.body.privacyAccepted),
    });

    // Real-time auto-save to linked Google Sheet & optional email notification (non-blocking)
    void appendApplicationToGoogleSheet(application);
    void sendMerchantApplicationEmail(application);

    res.status(201).json({
      success: true,
      message: 'Votre demande a été envoyée avec succès.',
      applicationId: application.id,
    });
  } catch {
    console.error('Merchant application submission failed.');
    res.status(500).json({
      error: 'Une erreur technique est survenue lors de l’envoi. Veuillez réessayer plus tard.',
    });
  }
});

// Contact inquiry submission (Public)
app.post('/api/contact', formRateLimiter, async (req: Request, res: Response) => {
  try {
    const validation = validateContactSubmission(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        error: 'Validation failed',
        errors: validation.errors,
      });
    }

    const submission = await createContactSubmission({
      name: sanitizeInput(req.body.name),
      phone: sanitizeInput(req.body.phone),
      email: req.body.email ? sanitizeInput(req.body.email) : undefined,
      subject: sanitizeInput(req.body.subject),
      message: sanitizeInput(req.body.message),
    });

    // Real-time auto-save to linked Google Sheet & optional email notification (non-blocking)
    void appendContactToGoogleSheet(submission);
    void sendContactSubmissionEmail(submission);

    res.status(201).json({
      success: true,
      message: 'Votre message a été envoyé avec succès.',
    });
  } catch {
    console.error('Contact submission failed.');
    res.status(500).json({
      error: 'Impossible d’enregistrer votre message. Veuillez réessayer plus tard.',
    });
  }
});

// ----------------------------------------------------
// PROTECTED ADMIN API ROUTES (AUTHENTICATED + ALLOWLISTED)
// ----------------------------------------------------

app.use('/api/admin', adminRateLimiter);

// Verify Admin Identity & Sync User
app.get('/api/admin/me', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.uid || !req.user?.email) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const synced = await getOrCreateUser(req.user.uid, req.user.email, req.user.admin === true);
    const effectiveRole = req.user.admin === true ? 'admin' : synced.role;
    res.json({
      user: {
        uid: synced.uid,
        email: synced.email,
        role: effectiveRole,
      },
    });
  } catch {
    console.error('Admin sync error.');
    res.status(500).json({ error: 'Admin session verification failed' });
  }
});

// Admin: View persistent audit trail of administrative actions
app.get('/api/admin/audit-logs', requireAuth, async (req: Request, res: Response) => {
  try {
    const rawLimit = req.query.limit ? Number.parseInt(String(req.query.limit), 10) : 100;
    const logs = await getAdminAuditLogs(Number.isFinite(rawLimit) ? rawLimit : 100);
    res.json(logs);
  } catch {
    console.error('Failed to fetch audit logs.');
    res.status(500).json({ error: 'Failed to retrieve audit logs' });
  }
});

// Admin: Query merchant applications
app.get('/api/admin/applications', requireAuth, async (req: Request, res: Response) => {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status.trim() : undefined;
    const rawSearch = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 120) : undefined;
    const rawLimit = req.query.limit ? Number.parseInt(String(req.query.limit), 10) : 50;
    const rawOffset = req.query.offset ? Number.parseInt(String(req.query.offset), 10) : 0;
    const limit = Number.isFinite(rawLimit) ? Math.min(200, Math.max(1, rawLimit)) : 50;
    const offset = Number.isFinite(rawOffset) ? Math.max(0, rawOffset) : 0;

    const items = await getMerchantApplications({ status, search: rawSearch, limit, offset });
    res.json(items);
  } catch {
    console.error('Failed to fetch applications for admin.');
    res.status(500).json({ error: 'Failed to retrieve applications' });
  }
});

// Admin: Get application stats
app.get('/api/admin/applications/stats', requireAuth, async (_req: Request, res: Response) => {
  try {
    const stats = await getMerchantApplicationsStats();
    res.json(stats);
  } catch {
    console.error('Failed to get stats for admin.');
    res.status(500).json({ error: 'Failed to retrieve stats' });
  }
});

// Admin: Get single application details
app.get('/api/admin/applications/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'Invalid application ID' });
    }
    const item = await getMerchantApplicationById(id);
    if (!item) {
      return res.status(404).json({ error: 'Application not found' });
    }
    res.json(item);
  } catch {
    console.error('Failed to fetch application details.');
    res.status(500).json({ error: 'Failed to retrieve application' });
  }
});

// Admin: Update application status
app.patch('/api/admin/applications/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'Invalid application ID' });
    }
    const { status, adminNotes } = req.body;

    const allowed = ['NEW', 'REVIEWING', 'CONTACTED', 'APPROVED', 'REJECTED'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const safeNotes =
      adminNotes === undefined ? undefined : sanitizeInput(String(adminNotes)).slice(0, 2000);
    const updated = await updateMerchantApplicationStatus(id, status, safeNotes);
    if (!updated) {
      return res.status(404).json({ error: 'Application not found' });
    }
    logAdminAction(
      req,
      'UPDATE_APPLICATION_STATUS',
      'merchant_application',
      `Status set to ${status}${safeNotes !== undefined ? ' (notes updated)' : ''}`,
      String(id)
    );
    res.json(updated);
  } catch {
    console.error('Failed to update application status.');
    res.status(500).json({ error: 'Failed to update status' });
  }
});

// Admin: Export applications to CSV (formula-injection protected)
app.get('/api/admin/applications-export.csv', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const applications = await getMerchantApplications({ limit: 1000 });
    const header = [
      'ID',
      'Store Name',
      'Contact Person',
      'Phone',
      'WhatsApp',
      'Wilaya',
      'Commune',
      'Business Type',
      'Product Category',
      'Daily Parcels',
      'Status',
      'Date Submitted',
    ].join(',');

    const rows = applications.map((item) =>
      [
        item.id,
        csvEscape(item.storeName),
        csvEscape(item.contactPerson),
        csvEscape(item.phone),
        csvEscape(item.whatsapp || ''),
        csvEscape(item.wilaya),
        csvEscape(item.commune),
        csvEscape(item.businessType),
        csvEscape(item.productCategory),
        item.estimatedDailyParcels,
        csvEscape(item.status),
        csvEscape(item.createdAt ? item.createdAt.toISOString() : ''),
      ].join(',')
    );

    const csvContent = [header, ...rows].join('\n');
    logAdminAction(
      req,
      'EXPORT_APPLICATIONS_CSV',
      'merchant_application',
      `Exported ${applications.length} merchant applications as CSV`
    );
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="drova_merchant_applications.csv"');
    res.send(csvContent);
  } catch {
    console.error('Failed to export applications CSV.');
    res.status(500).json({ error: 'CSV export failed' });
  }
});

// Admin: Get contact submissions
app.get('/api/admin/contacts', requireAuth, async (_req: Request, res: Response) => {
  try {
    const messages = await getContactSubmissions();
    res.json(messages);
  } catch {
    console.error('Failed to fetch contact submissions.');
    res.status(500).json({ error: 'Failed to retrieve messages' });
  }
});

// Admin: Update contact status
app.patch('/api/admin/contacts/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'Invalid contact ID' });
    }
    const { status } = req.body;
    const allowedStatuses = ['NEW', 'READ', 'RESPONDED', 'ARCHIVED'];
    if (typeof status !== 'string' || !allowedStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid contact status' });
    }
    const updated = await updateContactStatus(id, status);
    if (!updated) {
      return res.status(404).json({ error: 'Contact message not found' });
    }
    logAdminAction(req, 'UPDATE_CONTACT_STATUS', 'contact_submission', `Status set to ${status}`, String(id));
    res.json(updated);
  } catch {
    console.error('Failed to update contact status.');
    res.status(500).json({ error: 'Failed to update contact status' });
  }
});

// Admin: Get all website settings (including private Google Sheet link)
app.get('/api/admin/settings', requireAuth, async (_req: Request, res: Response) => {
  try {
    const settings = await getWebsiteSettings();
    res.json(settings);
  } catch {
    console.error('Failed to get admin settings.');
    res.status(500).json({ error: 'Failed to retrieve settings' });
  }
});

// Admin: Update website setting (single key)
app.patch('/api/admin/settings', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { key, value } = req.body;
    if (!key || typeof key !== 'string' || key.length > 80 || !/^[A-Z0-9_]+$/.test(key)) {
      return res.status(400).json({ error: 'Valid setting key required' });
    }
    if (typeof value !== 'string' || value.length > 20000) {
      return res.status(400).json({ error: 'Value string required' });
    }
    if (key === 'ECOTRACK_BASE_URL' && value.trim() && !sanitizeHttpUrl(value)) {
      return res.status(400).json({ error: 'ECOTRACK_BASE_URL must be a valid http/https URL' });
    }
    if (
      (key === 'SOCIAL_FACEBOOK' || key === 'SOCIAL_INSTAGRAM' || key === 'SOCIAL_LINKEDIN' || key === 'SOCIAL_TIKTOK') &&
      value.trim() &&
      !sanitizeHttpUrl(value)
    ) {
      return res.status(400).json({ error: `${key} must be a valid http/https URL` });
    }
    if (
      key === SHEETS_WEBHOOK_SETTING_KEY &&
      value.trim() &&
      !isValidSheetsWebhookUrl(value)
    ) {
      return res.status(400).json({
        error: 'GOOGLE_SHEET_WEBHOOK_URL must be a valid https://script.google.com/macros/s/... URL',
      });
    }
    const updated = await updateWebsiteSetting(key, value.trim());
    logAdminAction(req, 'UPDATE_SETTING', 'website_setting', `Updated setting ${key}`, key);
    res.json(updated);
  } catch {
    console.error('Failed to update setting.');
    res.status(500).json({ error: 'Failed to update setting' });
  }
});

// Admin: Test real-time Google Sheets Apps Script webhook
app.post('/api/admin/sheets-webhook/test', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const rawUrl = typeof req.body?.url === 'string' ? req.body.url : undefined;
    const rawSecret = typeof req.body?.secret === 'string' ? req.body.secret : undefined;
    const result = await testGoogleSheetWebhook(rawUrl, rawSecret);
    logAdminAction(
      req,
      'TEST_SHEETS_WEBHOOK',
      'website_setting',
      result.ok ? 'Google Sheets webhook ping succeeded' : `Webhook ping failed: ${result.message || 'error'}`,
      SHEETS_WEBHOOK_SETTING_KEY
    );
    if (!result.ok) {
      return res.status(400).json({ ok: false, error: result.message || 'فشل الاتصال بالرابط' });
    }
    res.json({ ok: true });
  } catch {
    res.status(500).json({ ok: false, error: 'تعذر اختبار رابط الحفظ التلقائي' });
  }
});

// Admin: Bulk update website settings in one request
app.put('/api/admin/settings/bulk', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const rawSettings = req.body?.settings;
    if (!rawSettings || typeof rawSettings !== 'object' || Array.isArray(rawSettings)) {
      return res.status(400).json({ error: 'Settings object required' });
    }

    const blockedKeys = new Set([AGENCIES_SETTING_KEY, TARIFFS_SETTING_KEY]);
    const urlKeys = new Set([
      'ECOTRACK_BASE_URL',
      'SOCIAL_FACEBOOK',
      'SOCIAL_INSTAGRAM',
      'SOCIAL_LINKEDIN',
      'SOCIAL_TIKTOK',
    ]);

    const entries: Array<{ key: string; value: string }> = [];
    for (const [key, value] of Object.entries(rawSettings)) {
      if (blockedKeys.has(key)) continue;
      if (!/^[A-Z0-9_]+$/.test(key) || key.length > 80) {
        return res.status(400).json({ error: `Invalid setting key: ${key}` });
      }
      if (typeof value !== 'string' || value.length > 5000) {
        return res.status(400).json({ error: `Invalid value for ${key}` });
      }
      const trimmed = value.trim();
      if (urlKeys.has(key) && trimmed && !sanitizeHttpUrl(trimmed)) {
        return res.status(400).json({ error: `${key} must be a valid http/https URL` });
      }
      if (key === SHEETS_WEBHOOK_SETTING_KEY && trimmed && !isValidSheetsWebhookUrl(trimmed)) {
        return res.status(400).json({
          error: 'GOOGLE_SHEET_WEBHOOK_URL must be a valid https://script.google.com/macros/s/... URL',
        });
      }
      entries.push({ key, value: trimmed });
    }

    if (entries.length === 0) {
      return res.status(400).json({ error: 'No valid settings provided' });
    }

    await updateWebsiteSettingsBulk(entries);
    const updatedSettings = await getWebsiteSettings();
    logAdminAction(req, 'UPDATE_SETTINGS_BULK', 'website_setting', `Updated ${entries.length} settings in transaction`);
    res.json({ success: true, settings: updatedSettings });
  } catch {
    console.error('Failed to bulk update settings.');
    res.status(500).json({ error: 'Failed to save settings' });
  }
});

// Admin: Replace official agencies & map pins list
app.put('/api/admin/agencies', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const rawList = req.body?.agencies;
    if (!Array.isArray(rawList)) {
      return res.status(400).json({ error: 'Agencies array required' });
    }
    if (rawList.length > 300) {
      return res.status(400).json({ error: 'Too many agencies (max 300)' });
    }

    const validated = [];
    const seenIds = new Set<string>();
    for (const item of rawList) {
      if (!item || typeof item !== 'object') {
        return res.status(400).json({ error: 'Invalid agency entry' });
      }
      const obj = item as Record<string, unknown>;
      const id = String(obj.id || '').trim();
      const nameAr = String(obj.nameAr || '').trim();
      const nameFr = String(obj.nameFr || '').trim();
      const wilayaCode = String(obj.wilayaCode || '').trim().padStart(2, '0');
      const wilayaInfo = ALGERIA_WILAYAS.find((w) => w.code === wilayaCode);
      const lat = Number(obj.lat);
      const lng = Number(obj.lng);
      const status = obj.status;

      if (!id || seenIds.has(id)) {
        return res.status(400).json({ error: `Invalid or duplicate agency id: ${id || '(empty)'}` });
      }
      if (!nameAr && !nameFr) {
        return res.status(400).json({ error: `Agency ${id} requires a name` });
      }
      if (!wilayaInfo) {
        return res.status(400).json({ error: `Invalid wilaya code: ${wilayaCode}` });
      }
      if (!Number.isFinite(lat) || lat < 18 || lat > 38 || !Number.isFinite(lng) || lng < -9 || lng > 13) {
        return res.status(400).json({ error: `Agency ${id} has out-of-range coordinates` });
      }
      if (!isValidAgencyStatus(status)) {
        return res.status(400).json({ error: `Invalid status for agency ${id}` });
      }
      const rawMapsUrl = typeof obj.mapsUrl === 'string' ? obj.mapsUrl.trim() : '';
      const safeMapsUrl = rawMapsUrl ? sanitizeHttpUrl(rawMapsUrl) : undefined;
      if (rawMapsUrl && !safeMapsUrl) {
        return res.status(400).json({ error: `Agency ${id} mapsUrl must start with http:// or https://` });
      }

      const phone = typeof obj.phone === 'string' && obj.phone.trim() ? obj.phone.trim().slice(0, 120) : undefined;
      const address = typeof obj.address === 'string' && obj.address.trim() ? obj.address.trim().slice(0, 300) : undefined;

      seenIds.add(id);
      validated.push({
        id: id.slice(0, 80),
        nameAr: (nameAr || nameFr).slice(0, 160),
        nameFr: (nameFr || nameAr).slice(0, 160),
        wilayaCode,
        wilayaAr: String(obj.wilayaAr || wilayaInfo.nameAr).trim().slice(0, 80),
        wilayaFr: String(obj.wilayaFr || wilayaInfo.nameFr).trim().slice(0, 80),
        lat,
        lng,
        status,
        ...(safeMapsUrl ? { mapsUrl: safeMapsUrl } : {}),
        ...(phone ? { phone } : {}),
        ...(address ? { address } : {}),
      });
    }

    const saved = await saveAgencies(validated);
    logAdminAction(req, 'UPDATE_AGENCIES', 'agency_list', `Saved ${saved.length} official agencies`);
    res.json({ success: true, agencies: saved });
  } catch {
    console.error('Failed to update agencies.');
    res.status(500).json({ error: 'Failed to save agencies' });
  }
});

// Admin: Update delivery tariffs matrix
app.put('/api/admin/tariffs', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const raw = req.body?.tariffs ?? req.body;
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return res.status(400).json({ error: 'Tariffs object required' });
    }
    const saved = await saveTariffs(raw);
    logAdminAction(req, 'UPDATE_TARIFFS', 'tariffs_matrix', 'Updated delivery tariffs matrix');
    res.json({ success: true, tariffs: saved });
  } catch {
    console.error('Failed to update tariffs.');
    res.status(500).json({ error: 'Failed to save tariffs' });
  }
});

// Admin: Update coverage wilaya status and details
app.patch('/api/admin/coverage/:code', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const code = String(req.params.code || '').trim().padStart(2, '0');
    const exists = ALGERIA_WILAYAS.some((w) => w.code === code);
    if (!exists) {
      return res.status(400).json({ error: 'Invalid wilaya code' });
    }

    const { status, agenciesCount, homeDelivery, stopDesk } = req.body;
    const allowedStatuses: WilayaStatus[] = ['ACTIVE', 'COMING_SOON', 'INACTIVE'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status. Use ACTIVE, COMING_SOON, or INACTIVE.' });
    }

    const parsedAgencies =
      agenciesCount === undefined ? undefined : Math.max(0, Math.min(500, Math.round(Number(agenciesCount))));
    if (agenciesCount !== undefined && !Number.isFinite(parsedAgencies)) {
      return res.status(400).json({ error: 'agenciesCount must be a non-negative number' });
    }

    const parsedHome = homeDelivery === undefined ? undefined : Boolean(homeDelivery);
    const parsedDesk = stopDesk === undefined ? undefined : Boolean(stopDesk);

    const updated = await updateCoverageWilayaStatus(code, status, parsedAgencies, parsedHome, parsedDesk);
    logAdminAction(req, 'UPDATE_COVERAGE', 'coverage_wilaya', `Wilaya ${code} set to ${status}`, code);
    res.json(updated);
  } catch {
    console.error('Failed to update coverage wilaya.');
    res.status(500).json({ error: 'Failed to update coverage' });
  }
});

// Admin: List authorized admin accounts (database + env-managed)
app.get('/api/admin/admins', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const dbAdmins = await listAdminUsers();
    const envEmails = getAllowedAdminEmailsList();
    const envSet = new Set(envEmails);
    const currentEmail = (req.user?.email || '').trim().toLowerCase();
    const currentUid = req.user?.uid || '';

    const byEmail = new Map<
      string,
      {
        id: number | null;
        uid: string | null;
        email: string;
        role: string;
        source: 'database' | 'env';
        protectedByEnv: boolean;
        isCurrentUser: boolean;
        createdAt: string | null;
      }
    >();

    for (const row of dbAdmins) {
      const normalized = row.email.trim().toLowerCase();
      byEmail.set(normalized, {
        id: row.id,
        uid: row.uid,
        email: normalized,
        role: row.role,
        source: envSet.has(normalized) ? 'env' : 'database',
        protectedByEnv: envSet.has(normalized),
        isCurrentUser: row.uid === currentUid || normalized === currentEmail,
        createdAt: row.createdAt ? row.createdAt.toISOString() : null,
      });
    }

    for (const envEmail of envEmails) {
      if (!byEmail.has(envEmail)) {
        byEmail.set(envEmail, {
          id: null,
          uid: null,
          email: envEmail,
          role: 'admin',
          source: 'env',
          protectedByEnv: true,
          isCurrentUser: envEmail === currentEmail,
          createdAt: null,
        });
      }
    }

    res.json({ admins: Array.from(byEmail.values()) });
  } catch {
    console.error('Failed to list admin accounts.');
    res.status(500).json({ error: 'تعذر تحميل قائمة المديرين.' });
  }
});

// Admin: Create or authorize a new admin account with Email & Password
app.post('/api/admin/admins', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const rawPassword = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!rawEmail || rawEmail.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      return res.status(400).json({ error: 'يرجى إدخال بريد إلكتروني صحيح.' });
    }
    if (rawPassword.length < 8 || rawPassword.length > 128) {
      return res.status(400).json({ error: 'كلمة المرور يجب أن تكون بين 8 و128 حرفاً.' });
    }

    let uid = '';
    let createdNewAuthUser = false;

    try {
      const existing = await adminAuth.getUserByEmail(rawEmail);
      uid = existing.uid;
    } catch (lookupErr) {
      const lookupCode = (lookupErr as { code?: string })?.code || '';
      if (lookupCode === 'auth/user-not-found') {
        const created = await adminAuth.createUser({
          email: rawEmail,
          password: rawPassword,
          emailVerified: true,
        });
        uid = created.uid;
        createdNewAuthUser = true;
      } else {
        throw lookupErr;
      }
    }

    const savedAdmin = await upsertAdminUser(uid, rawEmail);
    logAdminAction(
      req,
      'CREATE_ADMIN',
      'admin_user',
      createdNewAuthUser
        ? `Created and authorized admin ${rawEmail}`
        : `Authorized existing Firebase account ${rawEmail} as admin`,
      String(savedAdmin.id)
    );

    return res.status(createdNewAuthUser ? 201 : 200).json({
      success: true,
      createdNewAuthUser,
      admin: {
        id: savedAdmin.id,
        uid: savedAdmin.uid,
        email: savedAdmin.email,
        role: savedAdmin.role,
        createdAt: savedAdmin.createdAt ? savedAdmin.createdAt.toISOString() : null,
      },
      message: createdNewAuthUser
        ? `تم إنشاء وتفعيل حساب المدير (${rawEmail}) بنجاح. يمكنه الدخول الآن بالبريد وكلمة المرور.`
        : `الحساب (${rawEmail}) موجود مسبقاً في Firebase؛ تمت ترقيته إلى مدير بنجاح (مع الاحتفاظ بكلمة مروره الحالية).`,
    });
  } catch (error) {
    const code = (error as { code?: string })?.code || '';
    console.error('Failed to create admin account.', code ? `code=${code}` : '');

    if (code === 'auth/email-already-exists') {
      return res.status(409).json({ error: 'هذا البريد الإلكتروني مستخدم مسبقاً.' });
    }
    if (code === 'auth/invalid-password') {
      return res.status(400).json({ error: 'كلمة المرور غير مقبولة من Firebase. استخدم كلمة مرور أقوى.' });
    }
    if (code === 'auth/operation-not-allowed' || code === 'auth/configuration-not-found') {
      return res.status(400).json({
        error: 'فعّل تسجيل الدخول بالبريد وكلمة المرور في Firebase Console (Authentication → Sign-in method → Email/Password) أولاً.',
      });
    }
    if (code === 'auth/insufficient-permission' || code === 'auth/internal-error') {
      return res.status(500).json({
        error: 'الخادم لا يملك صلاحية Firebase Auth Admin بعد (roles/firebaseauth.admin). يرجى منح الصلاحية لحساب خدمة Cloud Run.',
      });
    }
    return res.status(500).json({ error: 'تعذر إنشاء حساب المدير.' });
  }
});

// Admin: Remove admin role from a database-managed admin account
app.delete('/api/admin/admins/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number.parseInt(String(req.params.id || ''), 10);
    if (!Number.isFinite(id) || id <= 0) {
      return res.status(400).json({ error: 'معرف المدير غير صالح.' });
    }

    const dbAdmins = await listAdminUsers();
    const target = dbAdmins.find((row) => row.id === id);
    if (!target) {
      return res.status(404).json({ error: 'لم يتم العثور على حساب المدير.' });
    }

    const targetEmail = target.email.trim().toLowerCase();
    const currentEmail = (req.user?.email || '').trim().toLowerCase();
    const currentUid = req.user?.uid || '';

    if (target.uid === currentUid || targetEmail === currentEmail) {
      return res.status(400).json({ error: 'لا يمكنك حذف صلاحية حسابك الحالي.' });
    }
    if (isAllowedAdminEmail(targetEmail)) {
      return res.status(400).json({
        error: 'هذا الحساب محمي عبر إعدادات الخادم (DROVA_ADMIN_EMAILS) ولا يمكن حذفه من اللوحة.',
      });
    }

    const deleted = await deleteAdminUserById(id);
    if (!deleted) {
      return res.status(404).json({ error: 'لم يتم العثور على حساب المدير.' });
    }

    if (deleted.uid && !deleted.uid.startsWith('pending_admin_')) {
      try {
        await adminAuth.revokeRefreshTokens(deleted.uid);
      } catch {
        // Non-fatal: DB role removal already blocks future API calls immediately
      }
    }

    logAdminAction(req, 'DELETE_ADMIN', 'admin_user', `Removed admin access for ${targetEmail}`, String(id));
    return res.json({ success: true, deletedId: id, email: targetEmail });
  } catch {
    console.error('Failed to remove admin account.');
    return res.status(500).json({ error: 'تعذر حذف صلاحية المدير.' });
  }
});

// ----------------------------------------------------
// FRONTEND STATIC / VITE INTEGRATION
// ----------------------------------------------------

// Always return JSON for unknown /api/* routes and Express API errors
app.all('/api/*', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

app.use((err: Error & { status?: number }, req: Request, res: Response, next: NextFunction) => {
  if (req.path.startsWith('/api/')) {
    const status = typeof err.status === 'number' ? err.status : 500;
    console.error('API middleware error:', status);
    return res.status(status).json({
      error: status === 400 ? 'Requête invalide.' : 'Une erreur technique est survenue.',
    });
  }
  return next(err);
});

async function startServer() {
  const http = await import('http');
  const fs = await import('fs');
  const server = http.createServer(app);

  const localDistPath = path.resolve(__dirname, 'dist');
  const cwdDistPath = path.resolve(process.cwd(), 'dist');
  const distPath = fs.existsSync(path.resolve(localDistPath, 'index.html'))
    ? localDistPath
    : cwdDistPath;
  const hasDist = fs.existsSync(path.resolve(distPath, 'index.html'));

  if (process.env.NODE_ENV === 'production' && hasDist) {
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  let shuttingDown = false;
  const shutdown = (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`Received ${signal}, shutting down gracefully...`);

    const forceExitTimer = setTimeout(() => {
      console.error('Forced shutdown after timeout.');
      process.exit(1);
    }, 10000);
    forceExitTimer.unref();

    server.close(async () => {
      try {
        await closePool();
        console.log('Database pool closed cleanly.');
        process.exit(0);
      } catch {
        console.error('Error closing database pool.');
        process.exit(1);
      }
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`DROVA Express server running on port ${PORT}`);
  });
}

startServer().catch(() => {
  console.error('Server startup failed.');
  process.exit(1);
});
