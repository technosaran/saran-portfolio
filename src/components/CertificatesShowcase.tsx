'use client';

import { ExternalLink } from 'lucide-react';
import { Certificate } from '@/lib/neon/db';
import { sanitizeExternalUrl } from '@/lib/security/sanitize';
import BrandLogo from './BrandLogo';

interface CertificatesShowcaseProps {
  certificates: Certificate[];
}

export default function CertificatesShowcase({ certificates }: CertificatesShowcaseProps) {
  if (certificates.length === 0) {
    return (
      <div className="text-center py-12 border border-dashed border-[#262b3a] bg-[#0c0e14]/50 rounded-xl text-zinc-400 text-xs font-mono">
        <p>No certifications published yet.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {certificates.map((cert) => (
        <div
          key={cert.id}
          className="flex flex-col justify-between rounded-xl border border-[#1f2432] bg-[#0f1118] card-bevel p-5 hover:border-[#2e364d] transition-colors"
        >
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <BrandLogo name={cert.provider} size={32} badgeVariant="none" />
              <span className="inline-flex items-center rounded-md border border-[#1f2432] bg-[#131620] px-2 py-0.5 text-[10px] font-mono text-zinc-400">
                {cert.issue_date || '2025'}
              </span>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-zinc-100 leading-snug">{cert.title}</h3>
              <div className="text-xs text-emerald-400 font-medium mt-1">{cert.provider}</div>
            </div>
          </div>

          {sanitizeExternalUrl(cert.url) && (
            <div className="pt-4 mt-3 border-t border-[#1b1f2b] flex justify-end text-[11px] font-mono">
              <a
                href={sanitizeExternalUrl(cert.url) as string}
                target="_blank"
                rel="noopener noreferrer"
                className="text-zinc-300 hover:text-emerald-300 inline-flex items-center gap-1 shrink-0"
              >
                <span>Verify</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
