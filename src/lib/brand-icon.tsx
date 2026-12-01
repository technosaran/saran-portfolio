import React from 'react';

interface BrandFaviconArtworkProps {
  size: number;
  fullBleed?: boolean;
}

/**
 * Renders the custom geometric SR monogram mark used across app icons.
 */
export function BrandFaviconArtwork({
  size,
  fullBleed = false,
}: BrandFaviconArtworkProps) {
  return (
    <div
      style={{
        width: size,
        height: size,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: fullBleed ? '#090b11' : 'transparent',
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient
            id="bg"
            x1="0"
            y1="0"
            x2="64"
            y2="64"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#131a29" />
            <stop offset="55%" stopColor="#0a0d14" />
            <stop offset="100%" stopColor="#07090e" />
          </linearGradient>
          <radialGradient
            id="emeraldGlow"
            cx="0"
            cy="0"
            r="1"
            gradientUnits="userSpaceOnUse"
            gradientTransform="translate(52 12) rotate(135) scale(36)"
          >
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
          </radialGradient>
          <radialGradient
            id="skyGlow"
            cx="0"
            cy="0"
            r="1"
            gradientUnits="userSpaceOnUse"
            gradientTransform="translate(12 52) rotate(-45) scale(34)"
          >
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </radialGradient>
          <linearGradient
            id="ring"
            x1="4"
            y1="4"
            x2="60"
            y2="60"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="50%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
          <linearGradient
            id="rGrad"
            x1="35"
            y1="18"
            x2="53"
            y2="46"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#6ee7b7" />
            <stop offset="45%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
          <clipPath id="cardClip">
            {fullBleed ? (
              <rect x="0" y="0" width="64" height="64" />
            ) : (
              <rect x="2" y="2" width="60" height="60" rx="14" />
            )}
          </clipPath>
        </defs>
        <g clipPath="url(#cardClip)">
          {fullBleed ? (
            <rect x="0" y="0" width="64" height="64" fill="url(#bg)" />
          ) : (
            <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#bg)" />
          )}
          <rect x="0" y="0" width="64" height="64" fill="url(#emeraldGlow)" />
          <rect x="0" y="0" width="64" height="64" fill="url(#skyGlow)" />
        </g>
        {!fullBleed && (
          <rect
            x="2.5"
            y="2.5"
            width="59"
            height="59"
            rx="13.5"
            stroke="url(#ring)"
            strokeWidth="2.4"
            strokeOpacity="0.9"
          />
        )}
        <path
          d="M27.8 22.6 C26.6 20.4 24.0 19.2 20.6 19.2 C16.4 19.2 13.6 21.5 13.6 24.8 C13.6 27.9 15.9 29.5 20.2 30.5 L22.1 30.9 C26.6 32.0 29.1 33.9 29.1 37.7 C29.1 42.0 25.7 44.8 20.5 44.8 C16.2 44.8 13.2 43.0 11.9 40.1"
          stroke="#f8fafc"
          strokeWidth="5.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M36.6 44.5 V19.5 H44.2 C48.8 19.5 51.6 22.1 51.6 26.1 C51.6 30.0 48.8 32.5 44.2 32.5 H36.6"
          stroke="url(#rGrad)"
          strokeWidth="5.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M43.9 32.6 L51.6 44.5"
          stroke="url(#rGrad)"
          strokeWidth="5.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
