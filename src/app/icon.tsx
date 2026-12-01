import { ImageResponse } from 'next/og';
import { BrandFaviconArtwork } from '@/lib/brand-icon';

export const runtime = 'nodejs';
export const size = {
  width: 48,
  height: 48,
};
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(<BrandFaviconArtwork size={size.width} />, {
    ...size,
  });
}
