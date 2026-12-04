import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/site';
import { getCachedPortfolioData } from '@/lib/data/portfolio-cache';
import { slugifyProjectTitle } from '@/lib/projects';
import { DEFAULT_CONTENT_LAST_MODIFIED } from '@/lib/seo';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const { profile, projects } = await getCachedPortfolioData();

  const fallbackModified = new Date(DEFAULT_CONTENT_LAST_MODIFIED);
  const profileUpdatedAt = profile.updated_at ? new Date(profile.updated_at) : null;
  const lastModified =
    profileUpdatedAt && !Number.isNaN(profileUpdatedAt.getTime())
      ? profileUpdatedAt
      : fallbackModified;

  const projectRoutes: MetadataRoute.Sitemap = projects.map((project) => {
    const projDate = project.created_at ? new Date(project.created_at) : null;
    const projModified =
      projDate && !Number.isNaN(projDate.getTime()) ? projDate : lastModified;

    return {
      url: `${baseUrl}/projects/${slugifyProjectTitle(project.title)}`,
      lastModified: projModified,
      changeFrequency: 'monthly',
      priority: 0.85,
    };
  });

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
