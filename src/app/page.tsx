export const revalidate = 60;

import type { Metadata } from 'next';
import PortfolioClientShell from '@/components/PortfolioClientShell';
import PortfolioSectionsLive from '@/components/PortfolioSectionsLive';
import {
  getCachedProfile,
  getCachedPortfolioData,
  getCachedExternalActivity,
} from '@/lib/data/portfolio-cache';
import { getSiteUrl } from '@/lib/site';

const SITE_URL = getSiteUrl();

function normalizeDisplayName(name?: string | null): string {
  const trimmed = name?.trim();
  if (!trimmed || trimmed.toUpperCase() === 'SARAN R') {
    return 'Saran R';
  }
  return trimmed;
}

function normalizeDashes(value: string): string {
  return value.replace(/[\u2013\u2014]/g, '-');
}

function truncateAtWordBoundary(value: string, maxLength = 160): string {
  const clean = normalizeDashes(value).replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  const slice = clean.slice(0, maxLength + 1);
  const lastSentenceEnd = slice.lastIndexOf('. ');
  if (lastSentenceEnd >= Math.floor(maxLength * 0.55)) {
    return slice.slice(0, lastSentenceEnd + 1).trim();
  }
  const lastSpace = slice.lastIndexOf(' ');
  const trimmed = lastSpace > 0 ? slice.slice(0, lastSpace) : clean.slice(0, maxLength);
  return trimmed.replace(/[,:;.\s-]+$/, '');
}

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getCachedProfile();
  const fullName = normalizeDisplayName(profile.full_name);
  const roleTitle = normalizeDashes(
    profile.title || 'AI & ML Engineering Student | Java & Full-Stack Developer'
  );
  const title = `${fullName} | ${roleTitle}`;
  const description = truncateAtWordBoundary(
    profile.bio ||
      'AI/ML engineering student at Panimalar Engineering College (2023-2027). Building scalable web platforms, computer vision pipelines, and cloud workloads with Next.js, PyTorch, and AWS.',
    160
  );
  const ogDescription = normalizeDashes(profile.headline || description);

  return {
    title,
    description,
    alternates: {
      canonical: '/',
    },
    openGraph: {
      title,
      description: ogDescription,
      url: SITE_URL,
      siteName: `${fullName} Portfolio`,
      type: 'profile',
      images: [
        {
          url: '/opengraph-image',
          width: 1200,
          height: 630,
          alt: `${fullName} | AI & ML Engineer Portfolio`,
          type: 'image/png',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: ogDescription,
      creator: '@technosaran',
      images: ['/twitter-image'],
    },
  };
}

export default async function Home() {
  const [portfolioData, externalActivity] = await Promise.all([
    getCachedPortfolioData(),
    getCachedExternalActivity(),
  ]);

  const { profile, projects, skills, experience, certificates, dataSource } = portfolioData;
  const displayName = normalizeDisplayName(profile.full_name);
  const jobTitle = normalizeDashes(
    profile.title || 'AI & ML Engineering Student | Java & Full-Stack Developer'
  );
  const personDescription = normalizeDashes(profile.bio || '');
  const sameAs = Array.from(
    new Set(
      [
        profile.github_url,
        profile.linkedin_url,
        profile.leetcode_url,
        profile.website_url,
      ].filter((url): url is string => Boolean(url))
    )
  );

  // Dynamic Rich Schema.org / JSON-LD Knowledge Graph for Google & Bing
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#person`,
        name: displayName,
        givenName: 'Saran',
        familyName: 'R',
        additionalName: 'technosaran',
        gender: 'https://schema.org/Male',
        jobTitle,
        description: personDescription,
        email: `mailto:${profile.email}`,
        telephone: profile.phone,
        url: SITE_URL,
        image: `${SITE_URL}/opengraph-image`,
        homeLocation: {
          '@type': 'Place',
          name: profile.location || 'Chennai, Tamil Nadu, India',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Chennai',
            addressRegion: 'Tamil Nadu',
            addressCountry: 'IN',
          },
        },
        alumniOf: {
          '@type': 'CollegeOrUniversity',
          name: profile.college,
          sameAs: 'https://en.wikipedia.org/wiki/Panimalar_Engineering_College',
        },
        knowsAbout:
          skills.length > 0
            ? skills.map((s) => normalizeDashes(s.name))
            : [
                'Artificial Intelligence',
                'Machine Learning',
                'Deep Learning',
                'PyTorch',
                'Computer Vision',
                'Natural Language Processing',
                'Next.js 16',
                'TypeScript',
                'PostgreSQL',
                'AWS Cloud',
                'Docker',
                'Algorithms & Data Structures',
              ],
        hasCredential: certificates.map((c) => ({
          '@type': 'EducationalOccupationalCredential',
          name: normalizeDashes(c.title),
          recognizedBy: {
            '@type': 'Organization',
            name: normalizeDashes(c.provider),
          },
          credentialCategory: 'Certificate',
          ...(c.url ? { url: c.url } : {}),
        })),
        sameAs,
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: `${displayName} | AI & ML Engineer Portfolio`,
        publisher: {
          '@id': `${SITE_URL}/#person`,
        },
        inLanguage: 'en-US',
      },
      {
        '@type': 'ProfilePage',
        '@id': `${SITE_URL}/#webpage`,
        url: SITE_URL,
        name: `${displayName} | Engineering Showcase`,
        isPartOf: {
          '@id': `${SITE_URL}/#website`,
        },
        about: {
          '@id': `${SITE_URL}/#person`,
        },
        mainEntity: {
          '@id': `${SITE_URL}/#person`,
        },
        primaryImageOfPage: `${SITE_URL}/opengraph-image`,
        dateModified: profile.updated_at
          ? new Date(profile.updated_at).toISOString()
          : new Date().toISOString(),
      },
      {
        '@type': 'ItemList',
        '@id': `${SITE_URL}/#projects-list`,
        name: 'Featured Engineering Systems',
        description: `Production software systems, computer vision models, and full-stack platforms architected by ${displayName}.`,
        itemListElement: projects.map((p, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'SoftwareSourceCode',
            name: normalizeDashes(p.title),
            description: normalizeDashes(p.description),
            programmingLanguage: p.tech_stack,
            ...(p.github_url ? { codeRepository: p.github_url } : {}),
            ...(p.live_url
              ? { targetProduct: { '@type': 'WebApplication', url: p.live_url } }
              : {}),
            author: {
              '@id': `${SITE_URL}/#person`,
            },
          },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Portfolio Home',
            item: SITE_URL,
          },
        ],
      },
    ],
  };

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
