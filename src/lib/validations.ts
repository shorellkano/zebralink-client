import { z } from 'zod';

function isValidOptionalUrl(input: string | null | undefined): boolean {
  if (!input) return true;
  const value = input.trim();
  if (!value) return true;

  try {
    const normalized = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    new URL(normalized);
    return true;
  } catch {
    return false;
  }
}

export function normalizeOptionalUrl(input: string | null | undefined): string | null {
  if (!input) return null;
  const value = input.trim();
  if (!value) return null;

  const normalized = /^https?:\/\//i.test(value) ? value : `https://${value}`;

  try {
    return new URL(normalized).toString();
  } catch {
    return value;
  }
}

export const profileSchema = z.object({
  name: z.string().max(100, 'Name must be under 100 characters').nullable(),
  title: z.string().max(100, 'Title must be under 100 characters').nullable(),
  company: z.string().max(100, 'Company must be under 100 characters').nullable(),
  bio: z.string().max(500, 'Bio must be under 500 characters').nullable(),
  email: z.string().email('Invalid email address').max(255).nullable().or(z.literal('')),
  website: z
    .string()
    .max(500)
    .nullable()
    .refine(isValidOptionalUrl, 'Invalid URL. Use example.com or https://example.com'),
  youtube_video_url: z
    .string()
    .max(500)
    .nullable()
    .refine(isValidOptionalUrl, 'Invalid video URL. Use example.com or https://example.com'),
  event_name: z.string().max(100).nullable(),
});

export const socialHandleSchema = z
  .string()
  .max(100, 'Handle too long')
 .regex(/^[a-zA-Z0-9._/-]*$/, 'Invalid characters in handle')
  .or(z.literal(''));

export function normalizeLinkedinHandle(input: string): string {
  const raw = (input || '').trim().replace(/^@+/, '');
  if (!raw) return '';

  // If they pasted a full URL (or domain), extract the useful path segment
  let pathname = raw;
  try {
    const url = new URL(raw.startsWith('http') ? raw : `https://${raw}`);
    if (/linkedin\.com$/i.test(url.hostname) || /linkedin\.com$/i.test(url.hostname.replace(/^www\./i, ''))) {
      pathname = url.pathname;
    }
  } catch {
    // Not a URL; treat as handle-ish input
  }

  const cleanPath = pathname
    .replace(/^https?:\/\/(www\.)?linkedin\.com\//i, '')
    .replace(/^\/+/, '')
    .split(/[?#]/)[0]
    .replace(/\/+$/, '');

  const parts = cleanPath.split('/').filter(Boolean);
  if (parts.length === 0) return '';

  // linkedin.com/in/<slug>
  if (parts[0].toLowerCase() === 'in' && parts[1]) return parts[1];

  // linkedin.com/company/<slug> (store as company/<slug> so we can link correctly)
  if (parts[0].toLowerCase() === 'company' && parts[1]) return `company/${parts[1]}`;

  // If user typed "in/slug" already, normalize it
  if (parts[0].toLowerCase() === 'company' && parts[1]) return `company/${parts[1]}`;

  // Fallback: keep first segment (best-effort)
  return parts[0];
}

export const phoneSchema = z.object({
  country_code: z.string().regex(/^\+\d{1,4}$/, 'Invalid country code'),
  number: z
    .string()
    .min(1, 'Phone number required')
    .max(20, 'Phone number too long')
    .regex(/^[\d\s-]+$/, 'Invalid phone number'),
  label: z.enum(['Mobile', 'WhatsApp', 'Office', 'Home']),
  is_public: z.boolean(),
});

export const leadSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Name too long'),
  email: z.string().trim().email('Invalid email address').max(255),
  phone: z
    .string()
    .max(30, 'Phone too long')
    .regex(/^[\d\s+()-]*$/, 'Invalid phone number')
    .or(z.literal(''))
    .optional(),
});

export const signupSchema = z.object({
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username too long')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Only letters, numbers, hyphens and underscores'),
  email: z.string().trim().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export function validateProfile(
  data: Record<string, unknown>
): string | null {  // Validate basic fields
  const basic = profileSchema.safeParse({
    name: data.name || null,
    title: data.title || null,
    company: data.company || null,
    bio: data.bio || null,
    email: data.email || null,
    website: data.website || null,
    youtube_video_url: data.youtube_video_url || null,
    event_name: data.event_name || null,
  });

  if (!basic.success) {
    return basic.error.errors[0].message;
  }

  // Validate social handles
  const socials = ['instagram', 'twitter', 'linkedin', 'facebook', 'snapchat', 'tiktok', 'youtube'] as const;
  for (const s of socials) {
    const raw = String(data[s] || '');
    const normalized = s === 'linkedin' ? normalizeLinkedinHandle(raw) : raw.trim().replace(/^@+/, '');
    const result = socialHandleSchema.safeParse(normalized);
    if (!result.success) {
      return `${s}: ${result.error.errors[0].message}`;
    }
  }

  return null;
}

export function validatePhones(
  phones: Array<z.input<typeof phoneSchema>>
): string | null {  for (let i = 0; i < phones.length; i++) {
    if (!phones[i].number?.trim()) continue;
    const result = phoneSchema.safeParse(phones[i]);
    if (!result.success) {
      return `Phone ${i + 1}: ${result.error.errors[0].message}`;
    }
  }
  return null;
}

