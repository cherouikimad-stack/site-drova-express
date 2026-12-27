import { boolean, integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

// Users table for website administrators
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  role: text('role').notNull().default('admin'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Merchant applications submitted via /become-a-partner
// COMPLETELY INDEPENDENT FROM ANY CRM
export const merchantApplications = pgTable('merchant_applications', {
  id: serial('id').primaryKey(),
  storeName: text('store_name').notNull(),
  contactPerson: text('contact_person').notNull(),
  phone: text('phone').notNull(),
  whatsapp: text('whatsapp'),
  wilaya: text('wilaya').notNull(),
  commune: text('commune').notNull(),
  businessType: text('business_type').notNull(),
  productCategory: text('product_category').notNull(),
  estimatedDailyParcels: integer('estimated_daily_parcels').notNull(),
  currentDeliveryCompany: text('current_delivery_company'),
  facebookUrl: text('facebook_url'),
  instagramUrl: text('instagram_url'),
  websiteUrl: text('website_url'),
  notes: text('notes'),
  privacyAccepted: boolean('privacy_accepted').notNull().default(true),
  status: text('status').notNull().default('NEW'), // NEW, REVIEWING, CONTACTED, APPROVED, REJECTED
  adminNotes: text('admin_notes'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Contact inquiries submitted via /contact
export const contactSubmissions = pgTable('contact_submissions', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  phone: text('phone').notNull(),
  email: text('email'),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('NEW'), // NEW, READ, RESPONDED, ARCHIVED
  createdAt: timestamp('created_at').defaultNow(),
});

// Configurable website statistics & settings
// Prevents displaying hardcoded or fabricated statistics
export const websiteSettings = pgTable('website_settings', {
  key: text('key').primaryKey(), // 'NUMBER_OF_WILAYAS', 'NUMBER_OF_AGENCIES', etc.
  value: text('value').notNull(),
  description: text('description'),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Coverage registry for Algerian Wilayas
export const coverageWilayas = pgTable('coverage_wilayas', {
  code: text('code').primaryKey(), // '16', '31', '25', etc.
  nameAr: text('name_ar').notNull(),
  nameFr: text('name_fr').notNull(),
  status: text('status').notNull().default('ACTIVE'), // 'ACTIVE', 'COMING_SOON'
  agenciesCount: integer('agencies_count').default(0),
  homeDelivery: boolean('home_delivery').default(true),
  stopDesk: boolean('stop_desk').default(true),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Persistent audit trail for administrative mutations & exports
export const adminAuditLogs = pgTable('admin_audit_logs', {
  id: serial('id').primaryKey(),
  adminUid: text('admin_uid').notNull(),
  adminEmail: text('admin_email').notNull(),
  action: text('action').notNull(),
  targetType: text('target_type').notNull(),
  targetId: text('target_id'),
  summary: text('summary').notNull(),
  ipAddress: text('ip_address'),
  createdAt: timestamp('created_at').defaultNow(),
});

