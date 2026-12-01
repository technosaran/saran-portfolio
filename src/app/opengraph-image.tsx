import { ImageResponse } from 'next/og';
import { getCachedPortfolioData } from '@/lib/data/portfolio-cache';
import {
  DEFAULT_ROLE_TITLE,
  normalizeDashes,
  normalizeDisplayName,
  truncateAtWordBoundary,
} from '@/lib/seo';
import { getSiteUrl } from '@/lib/site';

export const runtime = 'nodejs';
export const revalidate = 3600;
export const alt = 'Saran R | AI & ML Engineering Student and Full-Stack Developer';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

function getSiteHost(siteUrl: string): string {
  try {
    return new URL(siteUrl).host || 'technosaran.me';
  } catch {
    return 'technosaran.me';
  }
}

export default async function Image() {
  const siteHost = getSiteHost(getSiteUrl());

  let displayName = 'Saran R';
  let roleTitle = DEFAULT_ROLE_TITLE;
  let summary =
    'Full-Stack platforms, cloud infrastructure, computer vision pipelines, and deep learning architectures. Panimalar Engineering College (2023-2027).';
  let tags = [
    'Next.js',
    'TypeScript',
    'Java',
    'PyTorch',
    'AWS Cloud',
    'PostgreSQL',
    'Docker',
  ];

  try {
    const { profile, skills } = await getCachedPortfolioData();
    displayName = normalizeDisplayName(profile.full_name);
    roleTitle = normalizeDashes(profile.title || DEFAULT_ROLE_TITLE);
    summary = truncateAtWordBoundary(
      `${profile.college || 'Panimalar Engineering College'} (${profile.graduation_year || '2023-2027'}) - ${profile.bio || summary}`,
      165
    );

    if (skills.length > 0) {
      const preferred = skills
        .map((s) => normalizeDashes(s.name))
        .filter((name) => name.length <= 18);
      if (preferred.length >= 5) {
        tags = preferred.slice(0, 7);
      }
    }
  } catch {
    // Keep resilient static defaults if data fetch fails during image rendering
  }

  return new ImageResponse(
    (
      <div
        style={{
          backgroundColor: '#090a0f',
          backgroundImage:
            'radial-gradient(circle at 92% 8%, rgba(16, 185, 129, 0.20), rgba(16, 185, 129, 0) 42%), radial-gradient(circle at 8% 92%, rgba(56, 189, 248, 0.16), rgba(56, 189, 248, 0) 42%), linear-gradient(135deg, #090a0f 0%, #0d111c 55%, #090a0f 100%)',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '60px 80px',
          fontFamily: 'sans-serif',
          color: '#ffffff',
          position: 'relative',
          border: '1px solid rgba(255, 255, 255, 0.1)',
        }}
      >
        {/* Top Status Badge & Canonical Host */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '8px 18px',
              borderRadius: '6px',
              background: 'rgba(16, 185, 129, 0.12)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
            }}
          >
            <div
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                background: '#10b981',
              }}
            />
            <span
              style={{
                fontSize: '14px',
                color: '#34d399',
                fontWeight: 600,
                letterSpacing: '1px',
                fontFamily: 'monospace',
              }}
            >
              AVAILABLE FOR 2026/2027 ROLES
            </span>
          </div>

          <span
            style={{
              fontSize: '15px',
              color: '#94a3b8',
              fontFamily: 'monospace',
            }}
          >
            {siteHost}
          </span>
        </div>

        {/* Center Main Content */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div
            style={{
              fontSize: '68px',
              fontWeight: 900,
              letterSpacing: '-2px',
              lineHeight: 1.1,
              color: '#ffffff',
            }}
          >
            {displayName}
          </div>
          <div
            style={{
              fontSize: '28px',
              fontWeight: 600,
              color: '#38bdf8',
              letterSpacing: '-0.5px',
            }}
          >
            {roleTitle}
          </div>
          <div
            style={{
              fontSize: '19px',
              color: '#94a3b8',
              maxWidth: '900px',
              lineHeight: 1.5,
            }}
          >
            {summary}
          </div>
        </div>

        {/* Bottom Tech Stack Tags */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          {tags.map((tag) => (
            <div
              key={tag}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                fontSize: '14px',
                fontWeight: 500,
                color: '#cbd5e1',
                fontFamily: 'monospace',
              }}
            >
              {tag}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
