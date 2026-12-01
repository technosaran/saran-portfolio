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
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 border-t border-[#1e222d] pt-7">
      {certificates.map((cert) => {
        const href = sanitizeExternalUrl(cert.url);
        return (
          <div
            key={cert.id}
            className="rounded-lg border border-[#1e222d] bg-[#0f1117] p-5 flex flex-col justify-between gap-3"
          >
            <div>
              <h3 className="text-sm font-medium text-zinc-100 leading-snug">{cert.title}</h3>
              <p className="text-xs text-zinc-400 mt-1.5">{cert.provider}</p>
            </div>

            <div className="pt-3 border-t border-[#1a1e28] flex items-center justify-between text-xs font-mono text-zinc-500">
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
