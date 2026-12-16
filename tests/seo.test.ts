import { describe, it, expect, vi, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import sitemap from '@/app/sitemap';
import robots from '@/app/robots';
import manifest from '@/app/manifest';
import { CANONICAL_SITE_URL, getSiteUrl } from '@/lib/site';
import OpenGraphImage, {
  alt as opengraphAlt,
  contentType as opengraphContentType,
  size as opengraphSize,
} from '@/app/opengraph-image';
import Icon, { contentType as iconContentType, size as iconSize } from '@/app/icon';
import AppleIcon, {
  contentType as appleIconContentType,
  size as appleIconSize,
} from '@/app/apple-icon';
import { GET as getLlmsTxt } from '@/app/llms.txt/route';
import { metadata as notFoundMetadata } from '@/app/not-found';
import { metadata as privacyMetadata } from '@/app/privacy/page';
import { metadata as termsMetadata } from '@/app/terms/page';
import {
  buildDynamicKeywords,
  buildHomeSeoTitle,
  buildPortfolioJsonLd,
  buildSubpageJsonLd,
} from '@/lib/seo';
import {
  FALLBACK_CERTIFICATES,
  FALLBACK_EXPERIENCE,
  FALLBACK_PROFILE,
  FALLBACK_PROJECTS,
  FALLBACK_SKILLS,
} from '@/lib/fallback-data';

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

  it('sitemap generates valid canonical URLs for /, /resume.pdf, /privacy, and /terms with image sitemap on /', async () => {
    const entries = await sitemap();
    expect(entries.length).toBeGreaterThanOrEqual(4);

    const urls = entries.map((entry) => entry.url);
    entries.forEach((entry) => {
      expect(entry.url).not.toContain('#');
      expect(entry.url.startsWith('http')).toBe(true);
    });

    const pathnames = urls.map((url) => new URL(url).pathname);
    expect(pathnames).toContain('/');
    expect(pathnames).toContain('/resume.pdf');
    expect(pathnames).toContain('/privacy');
    expect(pathnames).toContain('/terms');
    expect(pathnames.some((p) => p.startsWith('/projects/'))).toBe(true);

    const homeEntry = entries.find((entry) => new URL(entry.url).pathname === '/');
    expect(homeEntry?.images?.[0]).toContain('/opengraph-image');
  });

  it('robots generates proper disallow rules for admin/private endpoints, AI bots, host, and sitemap', () => {
    const rules = robots();
    expect(rules.rules).toBeDefined();
    expect(rules.sitemap).toBeDefined();
    expect(rules.host).toBe(CANONICAL_SITE_URL);
    expect(String(rules.sitemap)).toContain('/sitemap.xml');

    const ruleList = Array.isArray(rules.rules) ? rules.rules : [rules.rules];
    const wildcardRule = ruleList.find((rule) => rule.userAgent === '*');
    expect(wildcardRule).toBeDefined();
    const disallowed = Array.isArray(wildcardRule?.disallow)
      ? wildcardRule.disallow
      : [wildcardRule?.disallow].filter(Boolean);
    expect(disallowed).toContain('/admin');
    expect(disallowed).toContain('/api/admin');
    expect(disallowed).toContain('/api/contact');

    const aiBotRule = ruleList.find(
      (rule) => Array.isArray(rule.userAgent) && rule.userAgent.includes('OAI-SearchBot')
    );
    expect(aiBotRule).toBeDefined();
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

  it('builds optimal SERP titles, deduplicated keywords, and interconnected JSON-LD Knowledge Graph', () => {
    const title = buildHomeSeoTitle(FALLBACK_PROFILE.full_name, FALLBACK_PROFILE.title);
    expect(title.length).toBeLessThanOrEqual(65);
    expect(title).toContain('Saran R');

    const keywords = buildDynamicKeywords(FALLBACK_PROFILE, FALLBACK_SKILLS, FALLBACK_PROJECTS);
    expect(keywords.length).toBeGreaterThanOrEqual(15);
    expect(keywords.length).toBeLessThanOrEqual(28);
    expect(new Set(keywords.map((k) => k.toLowerCase())).size).toBe(keywords.length);

    const graphDoc = buildPortfolioJsonLd({
      profile: FALLBACK_PROFILE,
      projects: FALLBACK_PROJECTS,
      skills: FALLBACK_SKILLS,
      experience: FALLBACK_EXPERIENCE,
      certificates: FALLBACK_CERTIFICATES,
      siteUrl: CANONICAL_SITE_URL,
    });

    const serialized = JSON.stringify(graphDoc);
    expect(serialized).not.toContain(EM_DASH);
    expect(serialized).not.toContain(EN_DASH);

    const graph = graphDoc['@graph'] as Array<Record<string, unknown>>;
    const types = graph.map((node) => node['@type']);
    expect(types).toContain('Person');
    expect(types).toContain('WebSite');
    expect(types).toContain('ProfilePage');
    expect(types).toContain('ImageObject');
    expect(types).toContain('FAQPage');
    expect(types).toContain('BreadcrumbList');
    expect(types.filter((t) => t === 'ItemList').length).toBe(2);

    const subpageDoc = buildSubpageJsonLd({
      path: '/privacy',
      title: 'Privacy Policy',
      description: 'Privacy details',
      siteUrl: CANONICAL_SITE_URL,
    });
    const subGraph = subpageDoc['@graph'] as Array<Record<string, unknown>>;
    expect(subGraph.map((n) => n['@type'])).toEqual(['WebPage', 'BreadcrumbList']);

    const unsafeDoc = buildPortfolioJsonLd({
      profile: {
        ...FALLBACK_PROFILE,
        email: '  ',
        updated_at: 'not-a-valid-date',
        leetcode_url: 'javascript:alert(1)',
      },
      projects: [
        {
          ...FALLBACK_PROJECTS[0],
          tech_stack: ['Next.js \u2014 16', 'PostgreSQL'],
          github_url: 'javascript:alert(2)',
          live_url: 'data:text/html,evil',
        },
      ],
      skills: FALLBACK_SKILLS,
      experience: FALLBACK_EXPERIENCE,
      certificates: [
        {
          ...FALLBACK_CERTIFICATES[0],
          url: 'vbscript:msgbox(1)',
        },
      ],
      siteUrl: CANONICAL_SITE_URL,
    });
    const unsafeSerialized = JSON.stringify(unsafeDoc);
    expect(unsafeSerialized).not.toContain('javascript:');
    expect(unsafeSerialized).not.toContain('data:text/html');
    expect(unsafeSerialized).not.toContain('vbscript:');
    expect(unsafeSerialized).not.toContain('mailto:');
    expect(unsafeSerialized).not.toContain(EM_DASH);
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

  it('icon and apple-icon render valid 48x48 and 180x180 PNG files', async () => {
    expect(iconSize).toEqual({ width: 48, height: 48 });
    expect(iconContentType).toBe('image/png');
    expect(appleIconSize).toEqual({ width: 180, height: 180 });
    expect(appleIconContentType).toBe('image/png');

    const [iconRes, appleRes] = await Promise.all([Icon(), AppleIcon()]);
    expect(iconRes.status).toBe(200);
    expect(appleRes.status).toBe(200);

    const iconBuf = Buffer.from(await iconRes.arrayBuffer());
    const appleBuf = Buffer.from(await appleRes.arrayBuffer());
    expect(iconBuf.readUInt32BE(16)).toBe(48);
    expect(iconBuf.readUInt32BE(20)).toBe(48);
    expect(appleBuf.readUInt32BE(16)).toBe(180);
    expect(appleBuf.readUInt32BE(20)).toBe(180);
  });

  it('llms.txt returns structured plain-text portfolio summary for AI search crawlers', async () => {
    const res = await getLlmsTxt();
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/plain');

    const text = await res.text();
    expect(text).toContain('# Saran R');
    expect(text).toContain('/resume.pdf');
    expect(text).toContain('## Projects');
    expect(text).toContain('## Technical Skills');
    expect(text).not.toContain(EM_DASH);
    expect(text).not.toContain(EN_DASH);
  });

  it('provides custom multi-size favicon.ico, vector favicon.svg, Apple touch icon, and PWA icons', () => {
    const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

    const icoPath = path.resolve(process.cwd(), 'src/app/favicon.ico');
    const ico = fs.readFileSync(icoPath);
    expect(ico.readUInt16LE(0)).toBe(0);
    expect(ico.readUInt16LE(2)).toBe(1);
    expect(ico.readUInt16LE(4)).toBeGreaterThanOrEqual(3);

    const svgPath = path.resolve(process.cwd(), 'public/favicon.svg');
    const svg = fs.readFileSync(svgPath, 'utf8');
    expect(svg).toContain('<svg');
    expect(svg).toContain('viewBox="0 0 64 64"');

    const expectedPngs: Array<[string, number, number]> = [
      ['public/apple-touch-icon.png', 180, 180],
      ['public/icon-192.png', 192, 192],
      ['public/icon-512.png', 512, 512],
    ];

    for (const [relPath, expectedW, expectedH] of expectedPngs) {
      const buf = fs.readFileSync(path.resolve(process.cwd(), relPath));
      expect(buf.subarray(0, 8)).toEqual(pngSignature);
      expect(buf.readUInt32BE(16)).toBe(expectedW);
      expect(buf.readUInt32BE(20)).toBe(expectedH);
    }

    const appManifest = manifest();
    const iconSrcs = (appManifest.icons ?? []).map((icon) => icon.src);
    expect(iconSrcs).toContain('/favicon.svg');
    expect(iconSrcs).toContain('/icon');
    expect(iconSrcs).toContain('/apple-icon');
    expect(iconSrcs).toContain('/icon-192.png');
    expect(iconSrcs).toContain('/icon-512.png');
  });
});
