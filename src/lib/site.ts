export const CANONICAL_SITE_URL = 'https://technosaran.me';

/**
 * Resolves the canonical public site URL.
 * Rejects stale `.vercel.app` aliases in production metadata so canonicals,
 * sitemaps, robots.txt, and Open Graph tags consistently point to https://technosaran.me.
 * Localhost URLs remain permitted for local development and testing.
 */
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) {
    return CANONICAL_SITE_URL;
  }

  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return CANONICAL_SITE_URL;
    }

    const host = parsed.hostname.toLowerCase();
    if (host === 'technosaran.vercel.app' || host === 'www.technosaran.me') {
      return CANONICAL_SITE_URL;
    }

    return raw.replace(/\/+$/, '');
  } catch {
    return CANONICAL_SITE_URL;
  }
}
