import type { Certificate, Experience, Profile, Project, Skill } from '@/lib/neon/db';
import { getSiteUrl } from '@/lib/site';
import { sanitizeExternalUrl } from '@/lib/security/sanitize';

export const DEFAULT_TWITTER_HANDLE = '@technosaran';
export const DEFAULT_SITE_LOCALE = 'en_US';
export const DEFAULT_CONTENT_LAST_MODIFIED = '2026-12-01T00:00:00.000Z';
export const DEFAULT_ROLE_TITLE = 'AI & ML Engineering Student | Java & Full-Stack Developer';
export const DEFAULT_DESCRIPTION =
  'Developer portfolio of Saran R, B.Tech AI & ML student at Panimalar Engineering College (2023-2027) building Next.js, PostgreSQL, Java, and applied ML systems.';

export const CORE_SEO_KEYWORDS = [
  'Saran R',
  'Saran R Portfolio',
  'technosaran',
  'AI & ML Engineering Student',
  'Java Developer',
  'Full-Stack Developer',
  'Next.js Developer',
  'TypeScript Engineer',
  'PostgreSQL Developer',
  'Panimalar Engineering College',
  'Chennai Software Developer',
  'Applied Machine Learning',
  'Computer Vision PyTorch',
  'NLP SpaCy',
  'techno_saran LeetCode',
];

export function normalizeDisplayName(name?: string | null): string {
  const trimmed = name?.trim();
  if (!trimmed || trimmed.toUpperCase() === 'SARAN R') {
    return 'Saran R';
  }
  return trimmed;
}

export function normalizeDashes(value: string): string {
  return value.replace(/[\u2013\u2014]/g, '-');
}

export function truncateAtWordBoundary(value: string, maxLength = 160): string {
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

/**
 * Produces an optimal 50-60 character SERP title when possible without exceeding 65 chars.
 */
export function buildHomeSeoTitle(fullName: string, rawRoleTitle?: string | null): string {
  const name = normalizeDisplayName(fullName);
  const role = normalizeDashes((rawRoleTitle || DEFAULT_ROLE_TITLE).trim());
  const full = `${name} | ${role}`;
  if (full.length <= 64) return full;
  const compact = `${name} | AI & ML Student, Java & Full-Stack Dev`;
  return compact.length <= 64 ? compact : truncateAtWordBoundary(full, 62);
}

/**
 * Builds deduplicated, bounded SEO keywords combining core intent terms, skills, and project titles.
 */
export function buildDynamicKeywords(
  profile: Profile,
  skills: Skill[] = [],
  projects: Project[] = []
): string[] {
  const seen = new Set<string>();
  const keywords: string[] = [];

  const pushKeyword = (raw?: string | null) => {
    if (!raw) return;
    const clean = normalizeDashes(raw).replace(/\s+/g, ' ').trim();
    if (!clean || clean.length < 2 || clean.length > 60) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    keywords.push(clean);
  };

  CORE_SEO_KEYWORDS.forEach(pushKeyword);
  pushKeyword(normalizeDisplayName(profile.full_name));
  pushKeyword(profile.college);
  pushKeyword(profile.location);

  for (const project of projects.slice(0, 6)) {
    const shortTitle = project.title.split(' - ')[0]?.trim();
    pushKeyword(shortTitle);
    for (const tech of (project.tech_stack || []).slice(0, 4)) {
      pushKeyword(tech);
    }
  }

  for (const skill of skills) {
    if (keywords.length >= 28) break;
    pushKeyword(skill.name);
  }

  return keywords.slice(0, 28);
}

export function getCanonicalSameAs(profile: Profile): string[] {
  return Array.from(
    new Set(
      [
        profile.github_url,
        profile.linkedin_url,
        profile.leetcode_url,
        profile.website_url,
      ]
        .map((url) => sanitizeExternalUrl(url))
        .filter((url): url is string => Boolean(url && !url.startsWith('/')))
    )
  );
}

export interface PortfolioJsonLdInput {
  profile: Profile;
  projects: Project[];
  skills: Skill[];
  experience: Experience[];
  certificates: Certificate[];
  siteUrl?: string;
}

/**
 * Generates an interconnected Schema.org JSON-LD Knowledge Graph for Google, Bing, and AI answer engines.
 */
export function buildPortfolioJsonLd({
  profile,
  projects,
  skills,
  experience,
  certificates,
  siteUrl = getSiteUrl(),
}: PortfolioJsonLdInput): Record<string, unknown> {
  const displayName = normalizeDisplayName(profile.full_name);
  const jobTitle = normalizeDashes(profile.title || DEFAULT_ROLE_TITLE);
  const personDescription = normalizeDashes(profile.bio || DEFAULT_DESCRIPTION);
  const sameAs = getCanonicalSameAs(profile);
  const parsedUpdatedAt = profile.updated_at ? new Date(profile.updated_at) : null;
  const lastModified =
    parsedUpdatedAt && !Number.isNaN(parsedUpdatedAt.getTime())
      ? parsedUpdatedAt.toISOString()
      : DEFAULT_CONTENT_LAST_MODIFIED;

  const skillNames =
    skills.length > 0
      ? skills.map((s) => normalizeDashes(s.name))
      : [
          'Artificial Intelligence',
          'Machine Learning',
          'Deep Learning',
          'Java',
          'TypeScript',
          'Next.js',
          'React',
          'PostgreSQL',
          'PyTorch',
          'OpenCV',
          'SpaCy',
          'AWS',
          'Docker',
          'Data Structures & Algorithms',
        ];

  const topProjectNames = projects.slice(0, 3).map((p) => normalizeDashes(p.title));
  const topSkillNames = skillNames.slice(0, 8);

  const faqEntities = [
    {
      '@type': 'Question',
      name: `Who is ${displayName} (${profile.college || 'Panimalar Engineering College'})?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: normalizeDashes(
          `${displayName} is a ${profile.degree || 'B.Tech Artificial Intelligence and Machine Learning'} student (${profile.graduation_year || '2023-2027'}) at ${profile.college || 'Panimalar Engineering College'} in ${profile.location || 'Chennai, Tamil Nadu'}. ${personDescription}`
        ),
      },
    },
    {
      '@type': 'Question',
      name: `What technologies and skills does ${displayName} work with?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: normalizeDashes(
          `${displayName} works across Java, TypeScript, Python, and SQL with frameworks and platforms including ${topSkillNames.join(', ')}.`
        ),
      },
    },
    {
      '@type': 'Question',
      name: `What software and AI/ML projects has ${displayName} built?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: normalizeDashes(
          topProjectNames.length > 0
            ? `Key projects include ${topProjectNames.join('; ')}.`
            : 'Key projects include full-stack web applications, computer vision detection pipelines, and NLP named entity recognition systems.'
        ),
      },
    },
    {
      '@type': 'Question',
      name: `How can recruiters contact ${displayName} or view his resume?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: normalizeDashes(
          `Recruiters and engineering teams can download the resume at ${siteUrl}/resume.pdf, submit an inquiry on ${siteUrl}/#contact, or email ${profile.email}.`
        ),
      },
    },
  ];

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ImageObject',
        '@id': `${siteUrl}/#primaryimage`,
        url: `${siteUrl}/opengraph-image`,
        contentUrl: `${siteUrl}/opengraph-image`,
        width: 1200,
        height: 630,
        encodingFormat: 'image/png',
        caption: `${displayName} - ${jobTitle}`,
      },
      {
        '@type': 'CollegeOrUniversity',
        '@id': `${siteUrl}/#college`,
        name: normalizeDashes(profile.college || 'Panimalar Engineering College'),
        sameAs: 'https://en.wikipedia.org/wiki/Panimalar_Engineering_College',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Chennai',
          addressRegion: 'Tamil Nadu',
          addressCountry: 'IN',
        },
      },
      {
        '@type': 'Person',
        '@id': `${siteUrl}/#person`,
        name: displayName,
        alternateName: ['SARAN R', 'technosaran', 'techno_saran'],
        givenName: 'Saran',
        familyName: 'R',
        additionalName: 'technosaran',
        gender: 'https://schema.org/Male',
        nationality: {
          '@type': 'Country',
          name: 'India',
        },
        jobTitle,
        description: personDescription,
        ...(profile.email?.trim() ? { email: `mailto:${profile.email.trim()}` } : {}),
        telephone: profile.phone,
        url: siteUrl,
        mainEntityOfPage: {
          '@id': `${siteUrl}/#webpage`,
        },
        image: {
          '@id': `${siteUrl}/#primaryimage`,
        },
        homeLocation: {
          '@type': 'Place',
          name: normalizeDashes(profile.location || 'Chennai, Tamil Nadu, India'),
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Chennai',
            addressRegion: 'Tamil Nadu',
            addressCountry: 'IN',
          },
        },
        alumniOf: {
          '@id': `${siteUrl}/#college`,
        },
        hasOccupation: {
          '@type': 'Occupation',
          name: 'Software & AI/ML Engineer',
          occupationLocation: {
            '@type': 'Country',
            name: 'India',
          },
          skills: skillNames.slice(0, 15).join(', '),
        },
        knowsAbout: skillNames,
        knowsLanguage: ['English'],
        hasCredential: certificates.map((c) => {
          const safeCertUrl = sanitizeExternalUrl(c.url);
          return {
            '@type': 'EducationalOccupationalCredential',
            name: normalizeDashes(c.title),
            recognizedBy: {
              '@type': 'Organization',
              name: normalizeDashes(c.provider),
            },
            credentialCategory: 'Certificate',
            ...(c.credential_id ? { identifier: normalizeDashes(c.credential_id) } : {}),
            ...(c.issue_date ? { dateCreated: normalizeDashes(c.issue_date) } : {}),
            ...(safeCertUrl ? { url: safeCertUrl } : {}),
          };
        }),
        sameAs,
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: siteUrl,
        name: `${displayName} | Developer Portfolio`,
        description: truncateAtWordBoundary(personDescription, 160),
        publisher: {
          '@id': `${siteUrl}/#person`,
        },
        copyrightHolder: {
          '@id': `${siteUrl}/#person`,
        },
        about: {
          '@id': `${siteUrl}/#person`,
        },
        inLanguage: 'en-US',
      },
      {
        '@type': 'ProfilePage',
        '@id': `${siteUrl}/#webpage`,
        url: siteUrl,
        name: `${displayName} | ${jobTitle}`,
        description: truncateAtWordBoundary(personDescription, 160),
        isPartOf: {
          '@id': `${siteUrl}/#website`,
        },
        about: {
          '@id': `${siteUrl}/#person`,
        },
        mainEntity: {
          '@id': `${siteUrl}/#person`,
        },
        primaryImageOfPage: {
          '@id': `${siteUrl}/#primaryimage`,
        },
        breadcrumb: {
          '@id': `${siteUrl}/#breadcrumb`,
        },
        inLanguage: 'en-US',
        dateModified: lastModified,
        significantLink: Array.from(new Set([`${siteUrl}/resume.pdf`, ...sameAs])),
        speakable: {
          '@type': 'SpeakableSpecification',
          cssSelector: ['#home h1', '#about p', '#projects h2'],
        },
      },
      {
        '@type': 'ItemList',
        '@id': `${siteUrl}/#projects-list`,
        name: 'Engineering & AI/ML Projects',
        description: `Full-stack web applications, computer vision pipelines, and NLP tools built by ${displayName}.`,
        numberOfItems: projects.length,
        itemListOrder: 'https://schema.org/ItemListOrderDescending',
        itemListElement: projects.map((p, idx) => {
          const safeGithubUrl = sanitizeExternalUrl(p.github_url);
          const safeLiveUrl = sanitizeExternalUrl(p.live_url);
          return {
            '@type': 'ListItem',
            position: idx + 1,
            item: {
              '@type': 'SoftwareSourceCode',
              name: normalizeDashes(p.title),
              description: normalizeDashes(p.description),
              programmingLanguage: (p.tech_stack || []).map(normalizeDashes),
              keywords: (p.tech_stack || []).map(normalizeDashes).join(', '),
              ...(safeGithubUrl ? { codeRepository: safeGithubUrl } : {}),
              ...(safeLiveUrl
                ? {
                    url: safeLiveUrl,
                    targetProduct: {
                      '@type': 'WebApplication',
                      name: normalizeDashes(p.title),
                      url: safeLiveUrl,
                      applicationCategory: 'DeveloperApplication',
                      operatingSystem: 'Web',
                    },
                  }
                : {}),
              author: {
                '@id': `${siteUrl}/#person`,
              },
              creator: {
                '@id': `${siteUrl}/#person`,
              },
            },
          };
        }),
      },
      ...(experience.length > 0
        ? [
            {
              '@type': 'ItemList',
              '@id': `${siteUrl}/#experience-list`,
              name: 'Internships & Engineering Experience',
              numberOfItems: experience.length,
              itemListElement: experience.map((exp, idx) => ({
                '@type': 'ListItem',
                position: idx + 1,
                item: {
                  '@type': 'Role',
                  roleName: normalizeDashes(exp.role),
                  description: normalizeDashes((exp.description || []).join(' ')),
                  temporalCoverage: normalizeDashes(exp.period),
                  memberOf: {
                    '@type': 'Organization',
                    name: normalizeDashes(exp.company),
                    ...(exp.location
                      ? {
                          location: {
                            '@type': 'Place',
                            name: normalizeDashes(exp.location),
                          },
                        }
                      : {}),
                  },
                },
              })),
            },
          ]
        : []),
      {
        '@type': 'FAQPage',
        '@id': `${siteUrl}/#faq`,
        mainEntity: faqEntities,
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${siteUrl}/#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Portfolio Home',
            item: siteUrl,
          },
        ],
      },
    ],
  };
}

export function buildSubpageJsonLd({
  path,
  title,
  description,
  siteUrl = getSiteUrl(),
}: {
  path: string;
  title: string;
  description: string;
  siteUrl?: string;
}): Record<string, unknown> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const pageUrl = `${siteUrl}${normalizedPath}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: normalizeDashes(title),
        description: normalizeDashes(description),
        isPartOf: {
          '@id': `${siteUrl}/#website`,
        },
        about: {
          '@id': `${siteUrl}/#person`,
        },
        inLanguage: 'en-US',
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Portfolio Home',
            item: siteUrl,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: normalizeDashes(title),
            item: pageUrl,
          },
        ],
      },
    ],
  };
}
