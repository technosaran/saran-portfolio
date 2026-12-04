import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/site';

const DISALLOWED_PATHS = [
  '/admin',
  '/admin/*',
  '/api/admin',
  '/api/admin/*',
  '/api/mcp',
  '/api/mcp/*',
  '/api/portfolio/stream',
  '/api/portfolio/data',
  '/api/contact',
];

const AI_SEARCH_BOTS = [
  'OAI-SearchBot',
  'GPTBot',
  'ChatGPT-User',
  'PerplexityBot',
  'ClaudeBot',
  'Applebot',
];

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/llms.txt', '/resume.pdf'],
        disallow: DISALLOWED_PATHS,
      },
      {
        userAgent: 'Googlebot',
        allow: ['/', '/llms.txt', '/resume.pdf'],
        disallow: DISALLOWED_PATHS,
      },
      {
        userAgent: 'Bingbot',
        allow: ['/', '/llms.txt', '/resume.pdf'],
        disallow: DISALLOWED_PATHS,
      },
      {
        userAgent: AI_SEARCH_BOTS,
        allow: ['/', '/llms.txt', '/resume.pdf'],
        disallow: DISALLOWED_PATHS,
      },
    ],
    host: siteUrl,
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
