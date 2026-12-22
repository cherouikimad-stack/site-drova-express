/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * DROVA Express - Direct Ecotrack Parcel Tracking Helpers
 */

export const ECOTRACK_TRACKING_BASE_URL = 'https://suivi.ecotrack.dz/fr/track/497/';

export function getEcotrackTrackingUrl(trackingNumber: string): string {
  const cleanNumber = trackingNumber.trim();
  return `${ECOTRACK_TRACKING_BASE_URL}${encodeURIComponent(cleanNumber)}`;
}

export function navigateToEcotrackTracking(trackingNumber: string): string {
  const url = getEcotrackTrackingUrl(trackingNumber);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  return url;
}
