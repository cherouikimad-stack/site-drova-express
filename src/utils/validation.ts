/**
 * Validation utilities for DROVA Express
 * Provides strict validation for Algerian telephone numbers, URLs, and submission fields.
 */

export function sanitizeInput(input: string | undefined | null): string {
  if (!input) return '';
  return input
    .replace(/[<>]/g, '') // Strip HTML tags
    .trim();
}

/**
 * Validates Algerian mobile or fixed line phone numbers.
 * Supported formats:
 * - 05XXXXXXXX, 06XXXXXXXX, 07XXXXXXXX (Mobile)
 * - 02XXXXXXX, 03XXXXXXX, 04XXXXXXX (Landlines)
 * - +2135XXXXXXXX, +2136XXXXXXXX, +2137XXXXXXXX
 * - 002135XXXXXXXX
 * With or without spaces, dots, or dashes.
 */
export function isValidAlgerianPhone(phone: string | undefined | null): boolean {
  if (!phone) return false;
  // Clean out common spacing/delimiters
  const cleaned = phone.replace(/[\s\-.()]/g, '');

  // Regex patterns:
  // Local mobile: starts with 05, 06, or 07 followed by 8 digits (total 10 digits)
  // Local fixed line: starts with 02, 03, 04 followed by 7 or 8 digits (total 9-10 digits)
  // International format: starts with (+213|00213|213) followed by (5|6|7)\d{8} or (2|3|4)\d{7,8}
  const localMobileRegex = /^0[567][0-9]{8}$/;
  const localFixedRegex = /^0[234][0-9]{7,8}$/;
  const intlRegex = /^(?:\+213|00213|213)[2-7][0-9]{7,8}$/;

  return localMobileRegex.test(cleaned) || localFixedRegex.test(cleaned) || intlRegex.test(cleaned);
}

export function isValidEmail(email: string | undefined | null): boolean {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

export function isValidUrl(url: string | undefined | null): boolean {
  if (!url || !url.trim()) return true; // Optional URLs can be empty
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export interface MerchantFormInput {
  storeName: string;
  contactPerson: string;
  phone: string;
  whatsapp?: string;
  wilaya: string;
  commune: string;
  businessType: string;
  productCategory: string;
  estimatedDailyParcels: number | string;
  currentDeliveryCompany?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  websiteUrl?: string;
  notes?: string;
  privacyAccepted: boolean;
}

export function validateMerchantApplication(data: Partial<MerchantFormInput>): {
  isValid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  if (!data.storeName || data.storeName.trim().length < 2) {
    errors.storeName = 'Store or company name is required (min 2 characters)';
  }

  if (!data.contactPerson || data.contactPerson.trim().length < 2) {
    errors.contactPerson = 'Contact person name is required';
  }

  if (!data.phone || !isValidAlgerianPhone(data.phone)) {
    errors.phone = 'Please provide a valid Algerian phone number (e.g., 0550 12 34 56)';
  }

  if (data.whatsapp && data.whatsapp.trim() && !isValidAlgerianPhone(data.whatsapp)) {
    errors.whatsapp = 'Invalid WhatsApp phone number';
  }

  if (!data.wilaya || data.wilaya.trim().length === 0) {
    errors.wilaya = 'Please select your Wilaya';
  }

  if (!data.commune || data.commune.trim().length === 0) {
    errors.commune = 'Please specify your Commune / City';
  }

  if (!data.businessType || data.businessType.trim().length === 0) {
    errors.businessType = 'Please select your business type';
  }

  if (!data.productCategory || data.productCategory.trim().length === 0) {
    errors.productCategory = 'Please specify your product category';
  }

  const parcels = Number(data.estimatedDailyParcels);
  if (isNaN(parcels) || parcels < 1 || parcels > 100000) {
    errors.estimatedDailyParcels = 'Please enter a realistic estimated daily volume (min 1)';
  }

  if (data.facebookUrl && !isValidUrl(data.facebookUrl)) {
    errors.facebookUrl = 'Invalid URL format (must begin with http:// or https://)';
  }

  if (data.instagramUrl && !isValidUrl(data.instagramUrl)) {
    errors.instagramUrl = 'Invalid URL format';
  }

  if (data.websiteUrl && !isValidUrl(data.websiteUrl)) {
    errors.websiteUrl = 'Invalid URL format';
  }

  if (data.privacyAccepted !== true) {
    errors.privacyAccepted = 'You must accept the data privacy terms to submit your request';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateContactSubmission(data: {
  name?: string;
  phone?: string;
  email?: string;
  subject?: string;
  message?: string;
}): { isValid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  if (!data.name || data.name.trim().length < 2) {
    errors.name = 'Name is required';
  }

  if (!data.phone || !isValidAlgerianPhone(data.phone)) {
    errors.phone = 'Valid phone number required';
  }

  if (data.email && !isValidEmail(data.email)) {
    errors.email = 'Valid email format required';
  }

  if (!data.subject || data.subject.trim().length < 3) {
    errors.subject = 'Subject is required';
  }

  if (!data.message || data.message.trim().length < 10) {
    errors.message = 'Message must contain at least 10 characters';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
