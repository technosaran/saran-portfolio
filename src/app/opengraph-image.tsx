import { ImageResponse } from 'next/og';

export const runtime = 'nodejs';
export const alt = 'Saran R | AI & ML Engineer and Full-Stack Architect';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://technosaran.me';

function getSiteHost(siteUrl: string): string {
  try {
    return new URL(siteUrl).host || 'technosaran.me';
  } catch {
    return 'technosaran.me';
  }
}

export default async function Image() {
  const siteHost = getSiteHost(SITE_URL);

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
            Saran R
          </div>
          <div
            style={{
              fontSize: '28px',
              fontWeight: 600,
              color: '#38bdf8',
              letterSpacing: '-0.5px',
            }}
          >
            Artificial Intelligence &amp; Machine Learning Engineer
          </div>
          <div
            style={{
              fontSize: '19px',
              color: '#94a3b8',
              maxWidth: '860px',
              lineHeight: 1.5,
            }}
          >
            Full-Stack platforms, cloud infrastructure, computer vision pipelines, and deep learning architectures. Panimalar Engineering College (2023-2027).
          </div>
        </div>

        {/* Bottom Tech Stack Tags */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {[
            'Next.js 16',
            'TypeScript',
            'PyTorch',
            'AWS Cloud',
            'PostgreSQL',
            'Docker',
            'Computer Vision',
          ].map((tag) => (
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
