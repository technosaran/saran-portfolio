import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Saran R | AI & ML Engineering Student Portfolio',
    short_name: 'Saran R',
    description:
      'Portfolio of Saran R - AI & ML Engineering Student, Java Developer, and Full-Stack Developer.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    lang: 'en-US',
    dir: 'ltr',
    categories: ['portfolio', 'technology', 'education'],
    background_color: '#090a0f',
    theme_color: '#10b981',
    icons: [
      {
        src: '/favicon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
      {
        src: '/icon',
        sizes: '48x48',
        type: 'image/png',
      },
      {
        src: '/apple-icon',
        sizes: '180x180',
        type: 'image/png',
      },
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  };
}
