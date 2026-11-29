import type { NextRequest } from 'next/server';

const PG_INT4_MAX = 2_147_483_647;

/**
 * Validates and normalizes an external or app-relative URL.
 * Accepts relative paths starting with a single `/` (rejecting `//` and `/\`),
 * and absolute URLs using only `http:` or `https:` protocols.
 */
export function sanitizeExternalUrl(url?: string | null): string | null {
  if (typeof url !== 'string') {
    return null;
  }

  const trimmed = url.trim();
  if (!trimmed || /[\u0000-\u001f\u007f]/.test(trimmed)) {
    return null;
  }

  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
      return null;
    }
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if ((parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.hostname) {
      return trimmed;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Escapes XML special characters so text/attributes inside SVG or XML are safe from injection.
 */
export function escapeXml(str: string | number): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Strips null bytes, unsafe ASCII control characters (preserving `\n` and `\t`),
 * HTML tags, and remaining angle brackets, then trims and caps at `maxLen`.
 */
export function sanitizePlainText(str: string, maxLen = 2000): string {
  if (typeof str !== 'string') {
    return '';
  }

  const cleaned = str
    .replace(/\r\n/g, '\n')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .replace(/<[^>]*>/g, '')
    .replace(/[<>]/g, '')
    .trim();

  if (maxLen <= 0) {
    return '';
  }

  return cleaned.slice(0, maxLen).trim();
}

/**
 * Parses a strict positive base-10 integer ID within PostgreSQL INT4 bounds [1, 2147483647].
 */
export function parsePositiveIntId(id: string): number | null {
  if (typeof id !== 'string' || !/^\d+$/.test(id)) {
    return null;
  }

  const parsed = Number.parseInt(id, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > PG_INT4_MAX) {
    return null;
  }

  return parsed;
}

/**
 * Extracts the best-effort client IP from proxy headers in priority order:
 * `x-vercel-forwarded-for`, `x-real-ip`, then the last non-empty `x-forwarded-for` entry.
 */
export function getClientIp(req: NextRequest | Pick<Request, 'headers'>): string {
  const vercelForwarded = req.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim();
  if (vercelForwarded) {
    return vercelForwarded.slice(0, 100);
  }

  const realIp = req.headers.get('x-real-ip')?.trim();
  if (realIp) {
    return realIp.slice(0, 100);
  }

  const forwardedFor = req.headers.get('x-forwarded-for');
  if (forwardedFor) {
    const entries = forwardedFor
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean);
    if (entries.length > 0) {
      return entries[entries.length - 1].slice(0, 100);
    }
  }

  return 'unknown';
}
