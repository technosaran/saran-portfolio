import { describe, it, expect, vi, afterEach } from 'vitest';
import sitemap from '@/app/sitemap';
import robots from '@/app/robots';
import manifest from '@/app/manifest';
import { CANONICAL_SITE_URL, getSiteUrl } from '@/lib/site';
import OpenGraphImage, {
  alt as opengraphAlt,
  contentType as opengraphContentType,
  size as opengraphSize,
} from '@/app/opengraph-image';
import { metadata as notFoundMetadata } from '@/app/not-found';
import { metadata as privacyMetadata } from '@/app/privacy/page';
import { metadata as termsMetadata } from '@/app/terms/page';

const EM_DASH = '\u2014';
const EN_DASH = '\u2013';

describe('SEO & Metadata specifications', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('getSiteUrl rejects stale vercel.app and www aliases while preserving localhost', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://technosaran.vercel.app');
    expect(getSiteUrl()).toBe(CANONICAL_SITE_URL);

    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://www.technosaran.me');
    expect(getSiteUrl()).toBe(CANONICAL_SITE_URL);

    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'http://localhost:3000/');
    expect(getSiteUrl()).toBe('http://localhost:3000');
  });

  it('sitemap generates valid canonical URLs for /, /privacy, and /terms without fragment identifiers (#)', () => {
    const entries = sitemap();
    expect(entries.length).toBeGreaterThanOrEqual(3);

    const urls = entries.map((entry) => entry.url);
    entries.forEach((entry) => {
      expect(entry.url).not.toContain('#');
      expect(entry.url.startsWith('http')).toBe(true);
    });

    const pathnames = urls.map((url) => new URL(url).pathname);
    expect(pathnames).toContain('/');
    expect(pathnames).toContain('/privacy');
    expect(pathnames).toContain('/terms');
  });

  it('robots generates proper disallow rules for admin endpoints and dynamic sitemap', () => {
    const rules = robots();
    expect(rules.rules).toBeDefined();
    expect(rules.sitemap).toBeDefined();
    expect(String(rules.sitemap)).toContain('/sitemap.xml');

    const ruleList = Array.isArray(rules.rules) ? rules.rules : [rules.rules];
    const wildcardRule = ruleList.find((rule) => rule.userAgent === '*');
    expect(wildcardRule).toBeDefined();
    const disallowed = Array.isArray(wildcardRule?.disallow)
      ? wildcardRule.disallow
      : [wildcardRule?.disallow].filter(Boolean);
    expect(disallowed).toContain('/admin');
    expect(disallowed).toContain('/api/admin');
  });

  it('manifest, opengraphAlt, notFoundMetadata, and legal page metadata contain zero em-dashes or en-dashes', () => {
    const serialized = JSON.stringify({
      manifest: manifest(),
      opengraphAlt,
      notFoundMetadata,
      privacyMetadata,
      termsMetadata,
    });

    expect(serialized).not.toContain(EM_DASH);
    expect(serialized).not.toContain(EN_DASH);
    expect(privacyMetadata.alternates?.canonical).toBe('/privacy');
    expect(termsMetadata.alternates?.canonical).toBe('/terms');
  });

  it('opengraph-image renders a valid 1200x630 PNG under 300KB for WhatsApp and social previews', async () => {
    expect(opengraphSize).toEqual({ width: 1200, height: 630 });
    expect(opengraphContentType).toBe('image/png');

    const response = await OpenGraphImage();
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('image/png');

    const buffer = Buffer.from(await response.arrayBuffer());
    expect(buffer.byteLength).toBeGreaterThan(1024);
    expect(buffer.byteLength).toBeLessThan(300 * 1024);

    // PNG signature check (89 50 4E 47 0D 0A 1A 0A)
    expect(buffer.subarray(0, 8)).toEqual(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    );

    // IHDR chunk width (bytes 16-19) and height (bytes 20-23)
    expect(buffer.readUInt32BE(16)).toBe(1200);
    expect(buffer.readUInt32BE(20)).toBe(630);
  });
});
