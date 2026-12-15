'use client';

import React, { useState } from 'react';
import { getCandidateLogoUrls, getEntityInfo } from '@/lib/logos';
import { getSkillLogo } from './TechLogos';

export interface BrandLogoProps {
  name: string;
  size?: number;
  className?: string;
  badgeVariant?: 'glass' | 'white' | 'dark' | 'none';
  showGlow?: boolean;
  alt?: string;
}

function BrandLogoContent({
  name,
  size = 28,
  alt,
  padding,
  preferLocalSvg = false,
}: {
  name: string;
  size: number;
  alt?: string;
  padding: number;
  preferLocalSvg?: boolean;
}) {
  const [candidateIndex, setCandidateIndex] = useState(0);
  const candidateUrls = React.useMemo(
    () => (preferLocalSvg ? [] : getCandidateLogoUrls(name, size)),
    [name, size, preferLocalSvg]
  );
  const activeUrl = candidateIndex < candidateUrls.length ? candidateUrls[candidateIndex] : null;
  const FallbackSvg = getSkillLogo(name);

  if (activeUrl) {
    const isOpaqueRasterSource = activeUrl.includes('img.logo.dev');
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        key={activeUrl}
        src={activeUrl}
        alt={alt ?? `${name} logo`}
        onError={() => setCandidateIndex((prev) => prev + 1)}
        className={`w-full h-full object-contain ${isOpaqueRasterSource ? 'bg-white' : ''}`}
        style={{ padding: isOpaqueRasterSource ? '2px' : `${padding}px` }}
        loading="eager"
        decoding="async"
      />
    );
  }

  return (
    <div className="flex items-center justify-center w-full h-full p-0.5">
      {React.createElement(FallbackSvg, { className: 'w-full h-full object-contain' })}
    </div>
  );
}

export default function BrandLogo({
  name,
  size = 28,
  className = '',
  badgeVariant = 'glass',
  showGlow = false,
  alt,
}: BrandLogoProps) {
  const info = getEntityInfo(name);

  const getBadgeStyle = () => {
    switch (badgeVariant) {
      case 'white':
        return 'bg-white border border-white/20 shadow-sm';
      case 'dark':
        return 'bg-[#0f111a] border border-white/[0.08] shadow-inner';
      case 'none':
        return 'bg-transparent border-0';
      case 'glass':
      default:
        return 'bg-[#14151b] border border-[#20222a] hover:border-zinc-700';
    }
  };

  const borderRadius = Math.max(6, Math.floor(size * 0.26));
  const padding = badgeVariant === 'none' ? 0 : Math.max(2, Math.floor(size * 0.12));

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 transition-all duration-200 overflow-hidden ${getBadgeStyle()} ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: `${borderRadius}px`,
        boxShadow: showGlow && info?.brandColor ? `0 0 16px ${info.brandColor}40` : undefined,
      }}
      title={name}
    >
      <BrandLogoContent
        key={`${name}:${size}`}
        name={name}
        size={size}
        alt={alt}
        padding={padding}
        preferLocalSvg={Boolean(info?.preferLocalSvg)}
      />
    </div>
  );
}
