import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/site';
import { FALLBACK_PROJECTS } from '@/lib/fallback-data';
import { slugifyProjectTitle } from '@/lib/projects';
import { DEFAULT_CONTENT_LAST_MODIFIED } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const lastModified = new Date(DEFAULT_CONTENT_LAST_MODIFIED);

  const projectRoutes: MetadataRoute.Sitemap = FALLBACK_PROJECTS.map((project) => ({
    url: `${baseUrl}/projects/${slugifyProjectTitle(project.title)}`,
    lastModified,
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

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
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
  ];
}
