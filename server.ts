import express, { Request, Response } from 'express';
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
import { getOrCreateUser } from './src/db/users.ts';
import { requireAuth, AuthRequest } from './src/middleware/auth.ts';
import {
  validateMerchantApplication,
  validateContactSubmission,
  sanitizeInput,
} from './src/utils/validation.ts';
import { TrackingService } from './src/services/trackingService.ts';
import {
  fetchCorridorWeather,
  fetchEcommerceCurrencyRates,
  searchAlgerianCommunes,
  ALGERIA_LOGISTICS_HUBS,
} from './src/services/publicApisService.ts';
import { ALGERIA_WILAYAS, WilayaStatus } from './src/config/coverage.ts';
import { isValidAgencyStatus, sanitizeHttpUrl } from './src/config/agencies.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));

// In-memory rate limiting to prevent spam and form abuse
const submissionRateMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const MAX_SUBMISSIONS_PER_WINDOW = 10;

function rateLimiter(req: Request, res: Response, next: () => void) {
  const forwarded = req.headers['x-forwarded-for'];
  const rawIp = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  const clientIp = (rawIp ? rawIp.split(',')[0].trim() : '') || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const entry = submissionRateMap.get(clientIp);

  if (!entry || now > entry.resetTime) {
    submissionRateMap.set(clientIp, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return next();
  }

  if (entry.count >= MAX_SUBMISSIONS_PER_WINDOW) {
    return res.status(429).json({
      error: 'Trop de requêtes. Veuillez patienter un instant avant de réessayer.',
    });
  }

  entry.count += 1;
  next();
}

// ----------------------------------------------------
// PUBLIC API ROUTES
// ----------------------------------------------------

// Configurable website statistics & public settings
app.get('/api/settings', async (_req: Request, res: Response) => {
  try {
    const settings = await getWebsiteSettings();
    const publicSettings: Record<string, string> = {};
    for (const [k, v] of Object.entries(settings)) {
      if (!k.startsWith('GOOGLE_SHEET_') && k !== AGENCIES_SETTING_KEY && k !== TARIFFS_SETTING_KEY) {
        publicSettings[k] = v;
      }
    }
    res.json(publicSettings);
  } catch (error) {
    console.error('Failed to get settings:', error);
    res.status(500).json({ error: 'Failed to retrieve website settings' });
  }
});

// Public DROVA Express offices & map markers
app.get('/api/agencies', async (_req: Request, res: Response) => {
  try {
    const agencies = await getAgencies();
    res.json(agencies);
  } catch (error) {
    console.error('Failed to get agencies:', error);
    res.status(500).json({ error: 'Failed to retrieve agencies' });
  }
});

// Public DROVA Express shipping tariffs matrix
app.get('/api/tariffs', async (_req: Request, res: Response) => {
  try {
    const tariffs = await getTariffs();
    res.json(tariffs);
  } catch (error) {
    console.error('Failed to get tariffs:', error);
    res.status(500).json({ error: 'Failed to retrieve tariffs' });
  }
});

// Algerian Wilayas coverage directory
app.get('/api/coverage', async (_req: Request, res: Response) => {
  try {
    const wilayas = await getAllCoverageWilayas();
    res.json(wilayas);
  } catch (error) {
    console.error('Failed to get coverage:', error);
    res.status(500).json({ error: 'Failed to retrieve coverage directory' });
  }
});

// Merchant registration submission (Public)
app.post('/api/merchant-applications', rateLimiter, async (req: Request, res: Response) => {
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

    res.status(201).json({
      success: true,
      message: 'Votre demande a été envoyée avec succès.',
      applicationId: application.id,
    });
  } catch (error) {
    console.error('Merchant application submission error:', error instanceof Error ? error.message : 'Unknown error');
    res.status(500).json({
      error: 'Une erreur technique est survenue lors de l’envoi. Veuillez réessayer plus tard.',
    });
  }
});

// Contact inquiry submission (Public)
app.post('/api/contact', rateLimiter, async (req: Request, res: Response) => {
  try {
    const validation = validateContactSubmission(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        error: 'Validation failed',
        errors: validation.errors,
      });
    }

    await createContactSubmission({
      name: sanitizeInput(req.body.name),
      phone: sanitizeInput(req.body.phone),
      email: req.body.email ? sanitizeInput(req.body.email) : undefined,
      subject: sanitizeInput(req.body.subject),
      message: sanitizeInput(req.body.message),
    });

    res.status(201).json({
      success: true,
      message: 'Votre message a été envoyé avec succès.',
    });
  } catch (error) {
    console.error('Contact submission error:', error instanceof Error ? error.message : 'Unknown error');
    res.status(500).json({
      error: 'Impossible d’enregistrer votre message. Veuillez réessayer plus tard.',
    });
  }
});

// Shipment tracking endpoint (Service abstraction)
app.post('/api/track', async (req: Request, res: Response) => {
  try {
    const trackingCode = req.body.trackingNumber || req.body.trackingCode;
    if (!trackingCode) {
      return res.status(400).json({ error: 'Tracking code is required' });
    }

    const result = await TrackingService.trackShipment(String(trackingCode));
    res.json(result);
  } catch (error) {
    console.error('Tracking query error:', error);
    res.status(500).json({ error: 'Tracking inquiry service temporarily unavailable' });
  }
});

// ----------------------------------------------------
// PUBLIC LOGISTICS & E-COMMERCE APIS
// (Powered by free public APIs: Open-Meteo, Frankfurter, Algerian Postal System)
// ----------------------------------------------------

// 1. Real-time Logistics Corridor Weather (Open-Meteo)
let weatherCache: { data: any; timestamp: number } | null = null;
const WEATHER_CACHE_TTL = 5 * 60 * 1000; // 5 minutes

app.get('/api/public/transit-weather', async (_req: Request, res: Response) => {
  try {
    const now = Date.now();
    if (weatherCache && now - weatherCache.timestamp < WEATHER_CACHE_TTL) {
      return res.json({ cached: true, hubs: weatherCache.data });
    }

    const hubs = await fetchCorridorWeather();
    weatherCache = { data: hubs, timestamp: now };
    res.json({ cached: false, hubs });
  } catch (error: any) {
    console.error('Transit weather error:', error);
    res.status(500).json({ error: 'Failed to retrieve corridor weather data' });
  }
});

// 2. Real-time Currency Exchange for E-Commerce Merchants (Frankfurter API)
let currencyCache: { data: any; timestamp: number } | null = null;
const CURRENCY_CACHE_TTL = 60 * 60 * 1000; // 1 hour

app.get('/api/public/currency-rates', async (_req: Request, res: Response) => {
  try {
    const now = Date.now();
    if (currencyCache && now - currencyCache.timestamp < CURRENCY_CACHE_TTL) {
      return res.json({ cached: true, ...currencyCache.data });
    }

    const rates = await fetchEcommerceCurrencyRates();
    currencyCache = { data: rates, timestamp: now };
    res.json({ cached: false, ...rates });
  } catch (error: any) {
    console.error('Currency rates error:', error);
    res.status(500).json({ error: 'Failed to retrieve currency rates' });
  }
});

// 3. Searchable Algerian Postal Codes & Communes Directory
app.get('/api/public/postal-codes', (req: Request, res: Response) => {
  try {
    const query = String(req.query.q || '').trim();
    const results = searchAlgerianCommunes(query);
    res.json({
      total: results.length,
      query,
      results,
    });
  } catch (error: any) {
    console.error('Postal codes query error:', error);
    res.status(500).json({ error: 'Failed to search postal codes directory' });
  }
});

// 4. IP Geolocation auto-detect for nearest Wilaya
app.get('/api/public/geo-detect', async (req: Request, res: Response) => {
  try {
    const clientIp = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress || '';
    
    // Check if client is in Algeria or query free IP geolocation
    let detectedWilaya = '16'; // Default Alger Hub
    let cityName = 'Alger';
    let countryName = 'Algeria';

    try {
      const geoRes = await fetch('https://freeipapi.com/api/json/' + encodeURIComponent(clientIp));
      if (geoRes.ok) {
        const geoData = await geoRes.json();
        if (geoData.countryName) countryName = geoData.countryName;
        if (geoData.cityName) cityName = geoData.cityName;

        const lowerCity = cityName.toLowerCase();
        if (lowerCity.includes('oran')) detectedWilaya = '31';
        else if (lowerCity.includes('constantine')) detectedWilaya = '25';
        else if (lowerCity.includes('setif') || lowerCity.includes('sétif')) detectedWilaya = '19';
        else if (lowerCity.includes('annaba')) detectedWilaya = '23';
        else if (lowerCity.includes('blida')) detectedWilaya = '09';
        else if (lowerCity.includes('tlemcen')) detectedWilaya = '13';
        else if (lowerCity.includes('batna')) detectedWilaya = '05';
        else if (lowerCity.includes('biskra')) detectedWilaya = '07';
        else if (lowerCity.includes('ghardaia')) detectedWilaya = '47';
        else if (lowerCity.includes('ouargla')) detectedWilaya = '30';
      }
    } catch (e) {
      // Ignore external geo error and use safe fallback
    }

    const wilayaInfo = ALGERIA_WILAYAS.find((w) => w.code === detectedWilaya) || ALGERIA_WILAYAS[15];

    res.json({
      ip: clientIp,
      country: countryName,
      city: cityName,
      wilayaCode: detectedWilaya,
      wilayaNameAr: wilayaInfo.nameAr,
      wilayaNameFr: wilayaInfo.nameFr,
      recommendedHub: wilayaInfo.nameFr,
    });
  } catch (error: any) {
    res.json({
      country: 'Algeria',
      city: 'Alger',
      wilayaCode: '16',
      wilayaNameAr: 'الجزائر',
      wilayaNameFr: 'Alger',
    });
  }
});

// ----------------------------------------------------
// DEVELOPER REST API V1 (FOR E-COMMERCE STORES)
// (Shopify, WooCommerce, Custom Store Integration)
// ----------------------------------------------------

// V1: List all 58 Wilayas with agency counts & delivery options
app.get('/api/v1/coverage/wilayas', async (_req: Request, res: Response) => {
  try {
    const liveWilayas = await getAllCoverageWilayas();
    const liveMap = new Map(liveWilayas.map((w) => [w.code, w]));
    const merged = ALGERIA_WILAYAS.map((base) => {
      const ov = liveMap.get(base.code);
      return {
        code: base.code,
        nameAr: ov?.nameAr || base.nameAr,
        nameFr: ov?.nameFr || base.nameFr,
        region: base.region,
        status: ov?.status || base.status,
        agenciesCount: ov?.agenciesCount ?? base.agencies,
        services: {
          homeDelivery: ov?.homeDelivery ?? base.homeDelivery,
          stopDesk: ov?.stopDesk ?? base.stopDesk,
        },
        standardLeadTimeHours: base.region === 'Sud' ? '48h - 72h' : '24h - 48h',
      };
    });

    res.json({
      version: '1.0',
      totalWilayas: merged.length,
      activeWilayas: merged.filter((w) => w.status === 'ACTIVE').length,
      wilayas: merged,
    });
  } catch (error) {
    console.error('Failed to load v1 coverage:', error);
    res.status(500).json({ error: 'Failed to retrieve coverage' });
  }
});

// V1: Public Shipment Tracking Endpoint
app.post('/api/v1/shipments/track', async (req: Request, res: Response) => {
  try {
    const trackingCode = String(req.body.trackingNumber || req.body.code || '').trim();
    if (!trackingCode) {
      return res.status(400).json({
        error: 'BAD_REQUEST',
        message: 'A valid tracking number (e.g. DRV-882390) is required in the request body.',
      });
    }

    const result = await TrackingService.trackShipment(trackingCode);
    res.json({
      success: true,
      query: trackingCode,
      shipment: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    res.status(500).json({ error: 'INTERNAL_ERROR', message: error.message });
  }
});

// V1: Shipping Tariff Estimator Endpoint
app.post('/api/v1/rates/estimate', (req: Request, res: Response) => {
  try {
    const originWilaya = String(req.body.originWilaya || '16').padStart(2, '0');
    const destinationWilaya = String(req.body.destinationWilaya || '16').padStart(2, '0');
    const deliveryType = String(req.body.deliveryType || 'HOME').toUpperCase(); // HOME or STOP_DESK
    const weightKg = Math.max(0.1, Number(req.body.weightKg || 1));

    const origin = ALGERIA_WILAYAS.find((w) => w.code === originWilaya);
    const dest = ALGERIA_WILAYAS.find((w) => w.code === destinationWilaya);

    if (!origin || !dest) {
      return res.status(400).json({
        error: 'INVALID_WILAYA',
        message: 'Origin and destination wilaya codes must be valid 2-digit Algerian wilaya codes (01 to 58).',
      });
    }

    let baseRate = 600;
    let leadTime = '24h - 48h';

    const isSameWilaya = originWilaya === destinationWilaya;
    const isNorthCentre = ['16', '09', '42', '35'].includes(originWilaya) && ['16', '09', '42', '35'].includes(destinationWilaya);
    const isDestinationSud = dest.region === 'Sud';
    const isFarSud = ['11', '01', '33', '54', '56'].includes(destinationWilaya);

    if (isSameWilaya) {
      baseRate = deliveryType === 'STOP_DESK' ? 350 : 450;
      leadTime = '24h';
    } else if (isNorthCentre) {
      baseRate = deliveryType === 'STOP_DESK' ? 400 : 500;
      leadTime = '24h';
    } else if (isFarSud) {
      baseRate = deliveryType === 'STOP_DESK' ? 1000 : 1250;
      leadTime = '48h - 72h';
    } else if (isDestinationSud) {
      baseRate = deliveryType === 'STOP_DESK' ? 700 : 850;
      leadTime = '48h';
    } else {
      baseRate = deliveryType === 'STOP_DESK' ? 500 : 650;
      leadTime = '24h - 48h';
    }

    const extraWeight = Math.max(0, weightKg - 5);
    const weightSurcharge = Math.round(extraWeight * 50);
    const finalRateDzd = baseRate + weightSurcharge;

    res.json({
      success: true,
      origin: { code: origin.code, nameFr: origin.nameFr, nameAr: origin.nameAr },
      destination: { code: dest.code, nameFr: dest.nameFr, nameAr: dest.nameAr },
      deliveryType,
      weightKg,
      currency: 'DZD',
      baseRateDzd: baseRate,
      weightSurchargeDzd: weightSurcharge,
      totalEstimatedRateDzd: finalRateDzd,
      estimatedLeadTime: leadTime,
      noteAr: 'هذا السعر تقديري مرجعي ويشمل خدمة التحصيل COD، وتستفيد المتاجر المسجلة من تخفيضات الحجم.',
      noteFr: 'Tarif indicatif incluant la gestion COD. Tarifs dégressifs disponibles pour les partenaires e-commerce.',
    });
  } catch (error: any) {
    res.status(500).json({ error: 'ESTIMATION_FAILED', message: error.message });
  }
});

// ----------------------------------------------------
// PROTECTED ADMIN API ROUTES (WEBSITE DATABASE ONLY)
// ----------------------------------------------------

// Verify Admin Identity & Sync User
app.get('/api/admin/me', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || !req.user.uid) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const synced = await getOrCreateUser(req.user.uid, req.user.email || 'admin@drovaexpress.com');
    res.json({
      user: {
        uid: synced.uid,
        email: synced.email,
        role: synced.role,
      },
    });
  } catch (error) {
    console.error('Admin sync error:', error instanceof Error ? error.message : 'Unknown error');
    res.status(500).json({ error: 'Admin session verification failed' });
  }
});

// Admin: Query merchant applications
app.get('/api/admin/applications', requireAuth, async (req: Request, res: Response) => {
  try {
    const status = req.query.status as string | undefined;
    const search = req.query.search as string | undefined;
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 50;
    const offset = req.query.offset ? parseInt(req.query.offset as string, 10) : 0;

    const items = await getMerchantApplications({ status, search, limit, offset });
    res.json(items);
  } catch (error) {
    console.error('Failed to fetch applications for admin:', error instanceof Error ? error.message : 'Unknown error');
    res.status(500).json({ error: 'Failed to retrieve applications' });
  }
});

// Admin: Get application stats
app.get('/api/admin/applications/stats', requireAuth, async (_req: Request, res: Response) => {
  try {
    const stats = await getMerchantApplicationsStats();
    res.json(stats);
  } catch (error) {
    console.error('Failed to get stats for admin:', error instanceof Error ? error.message : 'Unknown error');
    res.status(500).json({ error: 'Failed to retrieve stats' });
  }
});

// Admin: Get single application details
app.get('/api/admin/applications/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    const item = await getMerchantApplicationById(id);
    if (!item) {
      return res.status(404).json({ error: 'Application not found' });
    }
    res.json(item);
  } catch (error) {
    console.error('Failed to fetch application details:', error instanceof Error ? error.message : 'Unknown error');
    res.status(500).json({ error: 'Failed to retrieve application' });
  }
});

// Admin: Update application status
app.patch('/api/admin/applications/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { status, adminNotes } = req.body;

    const allowed = ['NEW', 'REVIEWING', 'CONTACTED', 'APPROVED', 'REJECTED'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const updated = await updateMerchantApplicationStatus(id, status, adminNotes);
    res.json(updated);
  } catch (error) {
    console.error('Failed to update application status:', error instanceof Error ? error.message : 'Unknown error');
    res.status(500).json({ error: 'Failed to update status' });
  }
});

// Admin: Export applications to CSV
app.get('/api/admin/applications-export.csv', requireAuth, async (_req: Request, res: Response) => {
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

    const rows = applications.map((app) => [
      app.id,
      `"${(app.storeName || '').replace(/"/g, '""')}"`,
      `"${(app.contactPerson || '').replace(/"/g, '""')}"`,
      `"${app.phone}"`,
      `"${app.whatsapp || ''}"`,
      `"${app.wilaya}"`,
      `"${app.commune}"`,
      `"${app.businessType}"`,
      `"${app.productCategory}"`,
      app.estimatedDailyParcels,
      app.status,
      app.createdAt ? app.createdAt.toISOString() : '',
    ].join(','));

    const csvContent = [header, ...rows].join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="drova_merchant_applications.csv"');
    res.send(csvContent);
  } catch (error) {
    console.error('Failed to export applications CSV:', error instanceof Error ? error.message : 'Unknown error');
    res.status(500).json({ error: 'CSV export failed' });
  }
});

// Admin: Get contact submissions
app.get('/api/admin/contacts', requireAuth, async (_req: Request, res: Response) => {
  try {
    const messages = await getContactSubmissions();
    res.json(messages);
  } catch (error) {
    console.error('Failed to fetch contact submissions:', error instanceof Error ? error.message : 'Unknown error');
    res.status(500).json({ error: 'Failed to retrieve messages' });
  }
});

// Admin: Update contact status
app.patch('/api/admin/contacts/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { status } = req.body;
    const updated = await updateContactStatus(id, status);
    res.json(updated);
  } catch (error) {
    console.error('Failed to update contact status:', error instanceof Error ? error.message : 'Unknown error');
    res.status(500).json({ error: 'Failed to update contact status' });
  }
});

// Admin: Get all website settings (including private Google Sheet link)
app.get('/api/admin/settings', requireAuth, async (_req: Request, res: Response) => {
  try {
    const settings = await getWebsiteSettings();
    res.json(settings);
  } catch (error) {
    console.error('Failed to get admin settings:', error instanceof Error ? error.message : 'Unknown error');
    res.status(500).json({ error: 'Failed to retrieve settings' });
  }
});

// Admin: Update website setting (single key)
app.patch('/api/admin/settings', requireAuth, async (req: Request, res: Response) => {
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
    const updated = await updateWebsiteSetting(key, value.trim());
    res.json(updated);
  } catch (error) {
    console.error('Failed to update setting:', error instanceof Error ? error.message : 'Unknown error');
    res.status(500).json({ error: 'Failed to update setting' });
  }
});

// Admin: Bulk update website settings in one request
app.put('/api/admin/settings/bulk', requireAuth, async (req: Request, res: Response) => {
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
      entries.push({ key, value: trimmed });
    }

    if (entries.length === 0) {
      return res.status(400).json({ error: 'No valid settings provided' });
    }

    await updateWebsiteSettingsBulk(entries);
    const updatedSettings = await getWebsiteSettings();
    res.json({ success: true, settings: updatedSettings });
  } catch (error) {
    console.error('Failed to bulk update settings:', error instanceof Error ? error.message : 'Unknown error');
    res.status(500).json({ error: 'Failed to save settings' });
  }
});

// Admin: Replace official agencies & map pins list
app.put('/api/admin/agencies', requireAuth, async (req: Request, res: Response) => {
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
    res.json({ success: true, agencies: saved });
  } catch (error) {
    console.error('Failed to update agencies:', error instanceof Error ? error.message : 'Unknown error');
    res.status(500).json({ error: 'Failed to save agencies' });
  }
});

// Admin: Update delivery tariffs matrix
app.put('/api/admin/tariffs', requireAuth, async (req: Request, res: Response) => {
  try {
    const raw = req.body?.tariffs ?? req.body;
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return res.status(400).json({ error: 'Tariffs object required' });
    }
    const saved = await saveTariffs(raw);
    res.json({ success: true, tariffs: saved });
  } catch (error) {
    console.error('Failed to update tariffs:', error instanceof Error ? error.message : 'Unknown error');
    res.status(500).json({ error: 'Failed to save tariffs' });
  }
});

// Admin: Update coverage wilaya status and details
app.patch('/api/admin/coverage/:code', requireAuth, async (req: Request, res: Response) => {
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
    res.json(updated);
  } catch (error) {
    console.error('Failed to update coverage wilaya:', error instanceof Error ? error.message : 'Unknown error');
    res.status(500).json({ error: 'Failed to update coverage' });
  }
});

// ----------------------------------------------------
// FRONTEND STATIC / VITE INTEGRATION
// ----------------------------------------------------

// Always return JSON for unknown /api/* routes and Express API errors
app.all('/api/*', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

app.use((err: Error & { status?: number }, req: Request, res: Response, next: (err?: unknown) => void) => {
  if (req.path.startsWith('/api/')) {
    const status = typeof err.status === 'number' ? err.status : 500;
    console.error('API middleware error:', status, err.message);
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

  const distPath = path.resolve(__dirname, 'dist');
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

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`DROVA Express server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
