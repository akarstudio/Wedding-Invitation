import type { WeddingFormValues } from '../types/wedding';

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function toSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

export function isValidSlugFormat(slug: string): boolean {
  return slug.length >= 2 && slug.length <= 80 && SLUG_REGEX.test(slug);
}

export function isSafeHttpUrl(url: string): boolean {
  if (!url.trim()) return true;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isValidLatitude(lat: number | null): boolean {
  if (lat === null) return true;
  return typeof lat === 'number' && Number.isFinite(lat) && lat >= -90 && lat <= 90;
}

export function isValidLongitude(lng: number | null): boolean {
  if (lng === null) return true;
  return typeof lng === 'number' && Number.isFinite(lng) && lng >= -180 && lng <= 180;
}

/**
 * Attempts to extract latitude & longitude from a standard Google Maps URL.
 * Shortened links (e.g. maps.app.goo.gl/...) cannot be resolved client-side
 * without server redirect inspection, so this safely returns null.
 */
export function extractCoordsFromMapsUrl(url: string): { lat: number; lng: number } | null {
  if (!url || !isSafeHttpUrl(url)) return null;
  const trimmed = url.trim();

  // Pattern 1: @lat,lng
  const atMatch = trimmed.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  if (atMatch) {
    const lat = parseFloat(atMatch[1]);
    const lng = parseFloat(atMatch[2]);
    if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      return { lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) };
    }
  }

  // Pattern 2: !3dLAT!4dLNG
  const bangMatch = trimmed.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
  if (bangMatch) {
    const lat = parseFloat(bangMatch[1]);
    const lng = parseFloat(bangMatch[2]);
    if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      return { lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) };
    }
  }

  // Pattern 3: ?q=lat,lng or &query=lat,lng or &destination=lat,lng
  try {
    const parsed = new URL(trimmed);
    const param =
      parsed.searchParams.get('q') ||
      parsed.searchParams.get('query') ||
      parsed.searchParams.get('destination') ||
      parsed.searchParams.get('ll');
    if (param) {
      const qMatch = param.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
      if (qMatch) {
        const lat = parseFloat(qMatch[1]);
        const lng = parseFloat(qMatch[2]);
        if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
          return { lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) };
        }
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function validateWeddingForm(values: WeddingFormValues): string[] {
  const errors: string[] = [];

  if (!values.brideName.trim() || values.brideName.trim().length > 100) {
    errors.push('Bride name is required (1–100 characters).');
  }
  if (!values.groomName.trim() || values.groomName.trim().length > 100) {
    errors.push('Groom name is required (1–100 characters).');
  }
  if (!isValidSlugFormat(values.slug.trim())) {
    errors.push('URL slug must be 2–80 lowercase letters, numbers, or single hyphens (e.g. abrar-ayonty).');
  }
  if (!values.weddingDate.trim() || values.weddingDate.trim().length > 60) {
    errors.push('Wedding date is required (max 60 characters).');
  }
  if (!values.weddingTime.trim() || values.weddingTime.trim().length > 60) {
    errors.push('Wedding time is required (max 60 characters).');
  }
  if (!values.venueName.trim() || values.venueName.trim().length > 160) {
    errors.push('Venue name is required (max 160 characters).');
  }
  if (!values.venueAddress.trim() || values.venueAddress.trim().length > 320) {
    errors.push('Complete venue address is required (max 320 characters).');
  }
  if (!isSafeHttpUrl(values.mapsShareUrl) || values.mapsShareUrl.length > 1000) {
    errors.push('Google Maps Share URL must be a valid http(s) link (max 1000 characters).');
  }
  if (!isSafeHttpUrl(values.mapsDirectionsUrl) || values.mapsDirectionsUrl.length > 1000) {
    errors.push('Google Maps Directions URL must be a valid http(s) link (max 1000 characters).');
  }
  if (!isValidLatitude(values.latitude)) {
    errors.push('Latitude must be between -90 and 90.');
  }
  if (!isValidLongitude(values.longitude)) {
    errors.push('Longitude must be between -180 and 180.');
  }
  if ((values.latitude === null) !== (values.longitude === null)) {
    errors.push('Provide both latitude and longitude, or leave both empty.');
  }
  if (values.contactNumber.length > 40) {
    errors.push('Contact number must be 40 characters or fewer.');
  }
  if (values.invitationMessage.length > 1000) {
    errors.push('Invitation message must be 1000 characters or fewer.');
  }
  if (values.closingMessage.length > 500) {
    errors.push('Closing message must be 500 characters or fewer.');
  }

  return errors;
}

export function sanitizeFormValuesForSave(values: WeddingFormValues): WeddingFormValues {
  return {
    ...values,
    slug: toSlug(values.slug),
    brideName: values.brideName.trim().slice(0, 100),
    groomName: values.groomName.trim().slice(0, 100),
    invitationHeading: values.invitationHeading.trim().slice(0, 120),
    coupleSeparator: values.coupleSeparator.trim().slice(0, 20),
    directionsButtonText: values.directionsButtonText.trim().slice(0, 60),
    weddingDate: values.weddingDate.trim().slice(0, 60),
    weddingTime: values.weddingTime.trim().slice(0, 60),
    venueName: values.venueName.trim().slice(0, 160),
    venueAddress: values.venueAddress.trim().slice(0, 320),
    mapsShareUrl: values.mapsShareUrl.trim().slice(0, 1000),
    mapsDirectionsUrl: values.mapsDirectionsUrl.trim().slice(0, 1000),
    latitude: values.latitude !== null && Number.isFinite(values.latitude) ? Number(values.latitude.toFixed(6)) : null,
    longitude: values.longitude !== null && Number.isFinite(values.longitude) ? Number(values.longitude.toFixed(6)) : null,
    contactNumber: values.contactNumber.trim().slice(0, 40),
    invitationMessage: values.invitationMessage.trim().slice(0, 1000),
    closingMessage: values.closingMessage.trim().slice(0, 500),
    coverImageUrl: values.coverImageUrl.trim().slice(0, 1000),
    coverImagePath: values.coverImagePath.trim().slice(0, 300),
    galleryImageUrls: values.galleryImageUrls.slice(0, 12),
    galleryImagePaths: values.galleryImagePaths.slice(0, 12),
  };
}
