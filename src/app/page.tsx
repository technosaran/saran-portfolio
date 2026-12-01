export const revalidate = 60;

import type { Metadata } from 'next';
import PortfolioClientShell from '@/components/PortfolioClientShell';
import PortfolioSectionsLive from '@/components/PortfolioSectionsLive';
import {
  getCachedPortfolioData,
  getCachedExternalActivity,
} from '@/lib/data/portfolio-cache';
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_SITE_LOCALE,
  DEFAULT_TWITTER_HANDLE,
  buildDynamicKeywords,
  buildHomeSeoTitle,
  buildPortfolioJsonLd,
  normalizeDashes,
  normalizeDisplayName,
  truncateAtWordBoundary,
} from '@/lib/seo';
import { getSiteUrl } from '@/lib/site';

const SITE_URL = getSiteUrl();

export async function generateMetadata(): Promise<Metadata> {
  const { profile, skills, projects } = await getCachedPortfolioData();
  const fullName = normalizeDisplayName(profile.full_name);
  const title = buildHomeSeoTitle(fullName, profile.title);
  const description = truncateAtWordBoundary(
    profile.bio || DEFAULT_DESCRIPTION,
    160
  );
  const ogDescription = truncateAtWordBoundary(
    normalizeDashes(profile.headline || description),
    200
  );
  const keywords = buildDynamicKeywords(profile, skills, projects);

  return {
    title: {
      absolute: title,
    },
    description,
    keywords,
    alternates: {
      canonical: '/',
    },
    openGraph: {
      type: 'profile',
      firstName: 'Saran',
      lastName: 'R',
      username: 'technosaran',
      gender: 'male',
      locale: DEFAULT_SITE_LOCALE,
      title,
      description: ogDescription,
      url: SITE_URL,
      siteName: `${fullName} | Developer Portfolio`,
      images: [
        {
          url: '/opengraph-image',
          width: 1200,
          height: 630,
          alt: `${fullName} | AI & ML Engineering Student and Full-Stack Developer`,
          type: 'image/png',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: ogDescription,
      creator: DEFAULT_TWITTER_HANDLE,
      site: DEFAULT_TWITTER_HANDLE,
      images: [
        {
          url: '/twitter-image',
          width: 1200,
          height: 630,
          alt: `${fullName} | AI & ML Engineering Student and Full-Stack Developer`,
        },
      ],
    },
  };
}

export default async function Home() {
  const [portfolioData, externalActivity] = await Promise.all([
    getCachedPortfolioData(),
    getCachedExternalActivity(),
  ]);

  const { profile, projects, skills, experience, certificates, dataSource } = portfolioData;

  const jsonLd = buildPortfolioJsonLd({
    profile,
    projects,
    skills,
    experience,
    certificates,
    siteUrl: SITE_URL,
  });

  const initialData = {
    profile,
    projects,
    skills,
    experience,
    certificates,
    dataSource,
  };

  return (
    <PortfolioClientShell initialData={initialData}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <PortfolioSectionsLive
        initialGithubData={externalActivity.githubData}
        initialLeetcodeData={externalActivity.leetcodeData}
      />
    </PortfolioClientShell>
  );
}
