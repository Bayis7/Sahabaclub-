// Input validation and sanitization synchronized with firebase-blueprint.json

export const FIELD_LIMITS = {
  title: { min: 2, max: 120 },
  storyTitle: { min: 2, max: 160 },
  slug: { min: 2, max: 120 },
  storySlug: { min: 2, max: 140 },
  edition: { min: 1, max: 20 },
  date: { min: 0, max: 40 },
  time: { min: 0, max: 40 },
  location: { min: 2, max: 140 },
  meetingPoint: { min: 2, max: 160 },
  plusCode: { min: 0, max: 40 },
  description: { min: 10, max: 4000 },
  url: { min: 0, max: 500 },
  guidelines: { min: 0, max: 2000 },
  fullName: { min: 2, max: 120 },
  email: { min: 5, max: 160 },
  phone: { min: 6, max: 30 },
  city: { min: 2, max: 100 },
  emergencyContact: { min: 4, max: 120 },
  applicationReason: { min: 10, max: 2000 },
  caption: { min: 0, max: 400 },
  excerpt: { min: 0, max: 300 },
  storyContent: { min: 10, max: 12000 },
  authorName: { min: 0, max: 100 },
  message: { min: 10, max: 3000 },
  maxGalleryImages: 12,
  maxInterests: 8,
} as const;

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]+$/;

export function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function isValidEmail(value: string): boolean {
  const trimmed = value.trim();
  return (
    trimmed.length >= FIELD_LIMITS.email.min &&
    trimmed.length <= FIELD_LIMITS.email.max &&
    EMAIL_REGEX.test(trimmed)
  );
}

export function isValidUrlOrAsset(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length === 0) return true;
  if (trimmed.length > FIELD_LIMITS.url.max) return false;
  return /^https?:\/\/.+/.test(trimmed) || /^\/[a-zA-Z0-9_\-./]+$/.test(trimmed);
}

export function resolveAssetUrl(url: string): string {
  if (!url) return '';
  if (url.startsWith('/assets/')) {
    const base = import.meta.env.BASE_URL || './';
    const normalizedBase = base.endsWith('/') ? base : `${base}/`;
    return `${normalizedBase}${url.slice(1)}`;
  }
  return url;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, FIELD_LIMITS.slug.max);
}

export function buildGoogleMapsUrl(plusCode: string, meetingPoint: string, location: string): string {
  const query = [plusCode, meetingPoint, location].filter(Boolean).join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function formatTimestamp(ts?: { toDate?: () => Date } | null): string {
  if (!ts || typeof ts.toDate !== 'function') return '—';
  const date = ts.toDate();
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function generateDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const stamp = Date.now().toString(36);
  return `${prefix}_${stamp}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}
