'use client';

import { ArrowUpRight, Award } from 'lucide-react';
import { Certificate } from '@/lib/neon/db';
import { sanitizeExternalUrl } from '@/lib/security/sanitize';
import { getEntityInfo } from '@/lib/logos';
import BrandLogo from './BrandLogo';

interface CertificatesShowcaseProps {
  certificates: Certificate[];
}

export default function CertificatesShowcase({ certificates }: CertificatesShowcaseProps) {
  if (certificates.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#232a3e] bg-[#0d1019] py-8 text-center text-sm text-zinc-400">
        No certifications published yet.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {certificates.map((cert) => {
        const href = sanitizeExternalUrl(cert.url);
        const entity = getEntityInfo(cert.provider);
        const brandColor = entity?.brandColor || '#818cf8';

        return (
          <article
            key={cert.id}
            className="group relative overflow-hidden rounded-2xl border border-[#20263b] bg-[#0e111b] card-bevel p-5 flex flex-col justify-between gap-4 hover:border-[#323b5c] hover:bg-[#121625] transition-all"
          >
            {/* Brand-colored top strip */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[2.5px] opacity-85 group-hover:opacity-100 transition-opacity"
              style={{ backgroundColor: brandColor }}
            />

            <div className="flex items-start gap-3.5">
              <BrandLogo
                name={cert.provider}
                size={38}
                badgeVariant="glass"
                showGlow
                className="mt-0.5 shrink-0"
              />
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-white leading-snug group-hover:text-cyan-100 transition-colors">
                  {cert.title}
                </h3>
                <p className="text-xs text-zinc-400 mt-1.5 leading-snug">{cert.provider}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#1b2133] flex items-center justify-between text-xs font-mono">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[#232a40] bg-[#0a0c14] px-2 py-0.5 text-[11px] text-zinc-300">
                <Award className="h-3 w-3" style={{ color: brandColor }} />
                <span>{cert.issue_date || '2025'}</span>
              </span>

              {href ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200 underline decoration-cyan-500/40 underline-offset-4 transition-colors"
                >
                  <span>Credential</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              ) : (
                <span className="text-[11px] text-zinc-500">Verified</span>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
