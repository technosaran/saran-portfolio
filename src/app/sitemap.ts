import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/site';
import { getCachedPortfolioData } from '@/lib/data/portfolio-cache';
import { FALLBACK_PROJECTS } from '@/lib/fallback-data';
import { slugifyProjectTitle } from '@/lib/projects';
import { DEFAULT_CONTENT_LAST_MODIFIED } from '@/lib/seo';

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const fallbackModified = new Date(DEFAULT_CONTENT_LAST_MODIFIED);
  let projects = FALLBACK_PROJECTS;
  let lastModified = fallbackModified;

  try {
    const portfolio = await getCachedPortfolioData();
    if (portfolio.projects.length > 0) {
      projects = portfolio.projects;
    }
    if (portfolio.profile?.updated_at) {
      const parsed = new Date(portfolio.profile.updated_at);
      if (!Number.isNaN(parsed.getTime())) {
        lastModified = parsed;
      }
    }
  } catch {
    projects = FALLBACK_PROJECTS;
  }

  const seenSlugs = new Set<string>();
  const projectRoutes: MetadataRoute.Sitemap = [];
  for (const project of projects) {
    const slug = slugifyProjectTitle(project.title);
    if (!slug || seenSlugs.has(slug)) continue;
    seenSlugs.add(slug);

    const projDate = project.created_at ? new Date(project.created_at) : null;
    const projModified =
      projDate && !Number.isNaN(projDate.getTime()) ? projDate : lastModified;

    projectRoutes.push({
      url: `${baseUrl}/projects/${slug}`,
      lastModified: projModified,
      changeFrequency: 'monthly',
      priority: 0.85,
    });
  }

  return [
    {
      url: baseUrl,
      lastModified,
      changeFrequency: 'weekly',
      priority: 1.0,
      images: [`${baseUrl}/opengraph-image`],
    },
    ...projectRoutes,
    {
      url: `${baseUrl}/resume.pdf`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: fallbackModified,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: fallbackModified,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
  ];
}
