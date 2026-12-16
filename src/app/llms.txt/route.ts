import { NextResponse } from 'next/server';
import { getCachedPortfolioData } from '@/lib/data/portfolio-cache';
import {
  DEFAULT_ROLE_TITLE,
  normalizeDashes,
  normalizeDisplayName,
} from '@/lib/seo';
import { getSiteUrl } from '@/lib/site';
import { slugifyProjectTitle } from '@/lib/projects';
import { sanitizeExternalUrl } from '@/lib/security/sanitize';

export const revalidate = 3600;

export async function GET() {
  const siteUrl = getSiteUrl();
  const { profile, projects, skills, experience, certificates } =
    await getCachedPortfolioData();

  const name = normalizeDisplayName(profile.full_name);
  const role = normalizeDashes(profile.title || DEFAULT_ROLE_TITLE);
  const bio = normalizeDashes(profile.bio || '');
  const college = normalizeDashes(profile.college || 'Panimalar Engineering College');
  const degree = normalizeDashes(
    profile.degree || 'Bachelor of Technology in Artificial Intelligence and Machine Learning'
  );
  const gradYear = normalizeDashes(profile.graduation_year || '2023 - 2027');
  const location = normalizeDashes(profile.location || 'Chennai, Tamil Nadu');

  const skillsByCategory = new Map<string, string[]>();
  for (const skill of skills) {
    const category = normalizeDashes(skill.category || 'Technical Skills');
    const existing = skillsByCategory.get(category) || [];
    existing.push(normalizeDashes(skill.name));
    skillsByCategory.set(category, existing);
  }

  const githubUrl = sanitizeExternalUrl(profile.github_url);
  const linkedinUrl = sanitizeExternalUrl(profile.linkedin_url);
  const leetcodeUrl = sanitizeExternalUrl(profile.leetcode_url);

  const lines: string[] = [
    `# ${name}`,
    '',
    `> ${role}. ${bio}`,
    '',
    '## Key Links',
    `- [Portfolio Home](${siteUrl})`,
    `- [Resume (PDF)](${siteUrl}/resume.pdf)`,
    ...(githubUrl ? [`- [GitHub (@technosaran)](${githubUrl})`] : []),
    ...(linkedinUrl ? [`- [LinkedIn](${linkedinUrl})`] : []),
    ...(leetcodeUrl ? [`- [LeetCode (techno_saran)](${leetcodeUrl})`] : []),
    `- [Privacy Policy](${siteUrl}/privacy)`,
    `- [Terms and Conditions](${siteUrl}/terms)`,
    '',
    '## Education',
    `- **Degree**: ${degree}`,
    `- **Institution**: ${college}`,
    `- **Duration**: ${gradYear}`,
    `- **Location**: ${location}, India`,
    '',
    '## Projects',
    ...projects.flatMap((project) => {
      const slug = slugifyProjectTitle(project.title);
      const safeLiveUrl = sanitizeExternalUrl(project.live_url);
      const safeGithubUrl = sanitizeExternalUrl(project.github_url);
      const links = [
        `[Case Study](${siteUrl}/projects/${slug})`,
        safeLiveUrl ? `[Live Demo](${safeLiveUrl})` : null,
        safeGithubUrl ? `[Source](${safeGithubUrl})` : null,
      ]
        .filter(Boolean)
        .join(' | ');
      const stack = project.tech_stack.map(normalizeDashes).join(', ');
      return [
        `- **${normalizeDashes(project.title)}**${links ? ` (${links})` : ''}: ${normalizeDashes(project.description)} Stack: ${stack}.`,
      ];
    }),
    '',
    '## Experience',
    ...experience.map(
      (exp) =>
        `- **${normalizeDashes(exp.role)}** at ${normalizeDashes(exp.company)} (${normalizeDashes(exp.period)}, ${normalizeDashes(exp.location || 'Remote')}): ${normalizeDashes((exp.description || []).join(' '))}`
    ),
    '',
    '## Technical Skills',
    ...Array.from(skillsByCategory.entries()).map(
      ([category, items]) => `- **${category}**: ${items.join(', ')}`
    ),
    '',
    '## Certifications',
    ...certificates.map((cert) => {
      const safeCertUrl = sanitizeExternalUrl(cert.url);
      return `- ${normalizeDashes(cert.title)} - ${normalizeDashes(cert.provider)} (${normalizeDashes(cert.issue_date || '2025')})${safeCertUrl ? ` - ${safeCertUrl}` : ''}`;
    }),
    '',
    '## Contact',
    `- Email: ${profile.email}`,
    `- Location: ${location}, India (IST / UTC+5:30)`,
    `- Contact Form: ${siteUrl}/#contact`,
    '',
  ];

  return new NextResponse(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
