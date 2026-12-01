'use client';

import { ArrowUpRight } from 'lucide-react';
import { Certificate } from '@/lib/neon/db';
import { sanitizeExternalUrl } from '@/lib/security/sanitize';

interface CertificatesShowcaseProps {
  certificates: Certificate[];
}

export default function CertificatesShowcase({ certificates }: CertificatesShowcaseProps) {
  if (certificates.length === 0) {
    return (
      <div className="border-t border-[#1e222d] pt-6 text-sm text-zinc-400">
        No certifications published yet.
      </div>
    );
  }

  return (
    <div className="divide-y divide-[#1a1e28] border-t border-[#1e222d]">
      {certificates.map((cert) => {
        const href = sanitizeExternalUrl(cert.url);
        return (
          <div
            key={cert.id}
            className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5"
          >
            <div>
              <h3 className="text-sm font-medium text-zinc-100">{cert.title}</h3>
              <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">{cert.provider}</p>
            </div>

            <div className="flex items-center gap-4 text-xs font-mono text-zinc-400 shrink-0">
              <span>{cert.issue_date || '2025'}</span>
              {href && (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 underline decoration-emerald-500/40 underline-offset-4"
                >
                  <span>Credential</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
