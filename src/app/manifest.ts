import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Saran R | AI & ML Engineering Student Portfolio',
    short_name: 'Saran R',
    description:
      'Portfolio of Saran R - AI & ML Engineering Student, Java Developer, and Full-Stack Developer.',
    start_url: '/',
    display: 'standalone',
    background_color: '#090a0f',
    theme_color: '#10b981',
    icons: [
      {
        src: '/favicon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
