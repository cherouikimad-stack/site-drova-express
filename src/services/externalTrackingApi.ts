/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * DROVA Express - Direct Ecotrack Parcel Tracking Helpers
 */

import { sanitizeHttpUrl } from '../config/agencies.ts';

export const ECOTRACK_TRACKING_BASE_URL = 'https://suivi.ecotrack.dz/fr/track/497/';

export function resolveEcotrackBaseUrl(customBaseUrl?: string): string {
  const safe = sanitizeHttpUrl(customBaseUrl);
  if (!safe) return ECOTRACK_TRACKING_BASE_URL;
  return safe.endsWith('/') ? safe : `${safe}/`;
}

export function getEcotrackTrackingUrl(trackingNumber: string, customBaseUrl?: string): string {
  const base = resolveEcotrackBaseUrl(customBaseUrl);
  const cleanNumber = trackingNumber.trim();
  return `${base}${encodeURIComponent(cleanNumber)}`;
}

export function navigateToEcotrackTracking(trackingNumber: string, customBaseUrl?: string): string {
  const url = getEcotrackTrackingUrl(trackingNumber, customBaseUrl);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  return url;
}
