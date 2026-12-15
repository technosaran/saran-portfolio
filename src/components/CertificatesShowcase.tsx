'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, Award, ChevronRight, Layers, X } from 'lucide-react';
import { Certificate } from '@/lib/neon/db';
import { sanitizeExternalUrl } from '@/lib/security/sanitize';
import { getEntityInfo } from '@/lib/logos';
import { useAccessibleModal } from '@/lib/hooks/useAccessibleModal';
import BrandLogo from './BrandLogo';

interface CertificatesShowcaseProps {
  certificates: Certificate[];
}

export interface CertificateProviderGroup {
  key: string;
  provider: string;
  brandColor: string;
  certificates: Certificate[];
}

/**
 * Groups certificates by normalized provider name while preserving first-seen order.
 * Providers with 2+ certificates are displayed as a stacked group card.
 */
export function groupCertificatesByProvider(
  certificates: Certificate[]
): CertificateProviderGroup[] {
  const groupsMap = new Map<string, CertificateProviderGroup>();

  for (const cert of certificates) {
    const provider = (cert.provider || 'Verified Issuer').trim();
    const key = provider.toLowerCase();
    const existing = groupsMap.get(key);

    if (existing) {
      existing.certificates.push(cert);
    } else {
      const entity = getEntityInfo(provider);
      groupsMap.set(key, {
        key,
        provider,
        brandColor: entity?.brandColor || '#38bdf8',
        certificates: [cert],
      });
    }
  }

  return Array.from(groupsMap.values());
}

export default function CertificatesShowcase({ certificates }: CertificatesShowcaseProps) {
  const [activeGroup, setActiveGroup] = useState<CertificateProviderGroup | null>(null);
  const [showScrollCue, setShowScrollCue] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const modalListRef = useRef<HTMLDivElement>(null);

  const groups = useMemo(() => groupCertificatesByProvider(certificates), [certificates]);

  const handleCloseModal = useCallback(() => {
    setActiveGroup(null);
    setShowScrollCue(false);
  }, []);

  const updateScrollCue = useCallback(() => {
    const el = modalListRef.current;
    if (!el) return;
    const remaining = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollCue(remaining > 8);
  }, []);

  useEffect(() => {
    if (!activeGroup) return;
    const raf = requestAnimationFrame(updateScrollCue);
    window.addEventListener('resize', updateScrollCue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', updateScrollCue);
    };
  }, [activeGroup, updateScrollCue]);

  useAccessibleModal(activeGroup !== null, dialogRef, handleCloseModal);

  if (certificates.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#232a3e] bg-[#0d1019] py-8 text-center text-sm text-zinc-400">
        No certifications published yet.
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {groups.map((group) => {
          // Single certificate from this provider -> standard card
          if (group.certificates.length === 1) {
            const cert = group.certificates[0];
            const href = sanitizeExternalUrl(cert.url);

            return (
              <article
                key={cert.id}
                className="group relative overflow-hidden rounded-2xl border border-[#20263b] bg-[#0e111b] card-bevel p-5 flex flex-col justify-between gap-4 hover:border-[#323b5c] hover:bg-[#121625] transition-all"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[2.5px] opacity-85 group-hover:opacity-100 transition-opacity"
                  style={{ backgroundColor: group.brandColor }}
                />

                <div className="flex items-start gap-3.5">
                  <BrandLogo
                    name={group.provider}
                    size={38}
                    badgeVariant="glass"
                    showGlow
                    className="mt-0.5 shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-white leading-snug group-hover:text-cyan-100 transition-colors">
                      {cert.title}
                    </h3>
                    <p className="text-xs text-zinc-400 mt-1.5 leading-snug">{group.provider}</p>
                    {cert.credential_id && (
                      <p className="text-[11px] font-mono text-zinc-500 mt-1 truncate">
                        ID: {cert.credential_id}
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#1b2133] flex items-center justify-between text-xs font-mono">
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-[#232a40] bg-[#0a0c14] px-2 py-0.5 text-[11px] text-zinc-300">
                    <Award className="h-3 w-3" style={{ color: group.brandColor }} />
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
          }

          // Multiple certificates from same provider -> stacked group card
          const previewCerts = group.certificates.slice(0, 2);
          const remainingCount = Math.max(0, group.certificates.length - previewCerts.length);

          return (
            <article
              key={`group-${group.key}`}
              className="group relative overflow-hidden rounded-2xl border border-[#242c46] bg-[#0e111b] card-bevel p-5 flex flex-col justify-between gap-3.5 hover:border-[#3b476e] hover:bg-[#121625] transition-all"
            >
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2.5px] opacity-90 group-hover:opacity-100 transition-opacity"
                style={{ backgroundColor: group.brandColor }}
              />

              <button
                type="button"
                onClick={() => setActiveGroup(group)}
                className="w-full text-left space-y-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 rounded-xl"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <BrandLogo
                      name={group.provider}
                      size={38}
                      badgeVariant="glass"
                      showGlow
                      className="shrink-0"
                    />
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-white leading-snug truncate group-hover:text-cyan-100 transition-colors">
                        {group.provider}
                      </h3>
                      <p className="text-[11px] font-mono text-zinc-400 mt-0.5">
                        {group.certificates.length} Verified Certifications
                      </p>
                    </div>
                  </div>
                </div>

                {/* Compact highlight list */}
                <ul className="space-y-1 text-xs text-zinc-300">
                  {previewCerts.map((cert) => (
                    <li key={cert.id} className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-1.5 w-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: group.brandColor }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{cert.title}</span>
                    </li>
                  ))}
                  {remainingCount > 0 && (
                    <li className="text-[11px] font-mono text-zinc-400 pl-3.5">
                      +{remainingCount} more {remainingCount === 1 ? 'course' : 'courses'}
                    </li>
                  )}
                </ul>
              </button>

              {/* Full list accessible to screen readers & crawlers */}
              <ul className="sr-only">
                {group.certificates.map((cert) => (
                  <li key={`sr-cert-${cert.id}`}>
                    {cert.title} - {group.provider} ({cert.issue_date || '2025'})
                  </li>
                ))}
              </ul>

              <div className="pt-3 border-t border-[#1b2133] flex items-center justify-between text-xs font-mono">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-[#232a40] bg-[#0a0c14] px-2 py-0.5 text-[11px] text-zinc-300">
                  <Layers className="h-3 w-3" style={{ color: group.brandColor }} />
                  <span>{group.certificates.length} credentials</span>
                </span>

                <button
                  type="button"
                  onClick={() => setActiveGroup(group)}
                  className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200 underline decoration-cyan-500/40 underline-offset-4 transition-colors cursor-pointer"
                >
                  <span>View all {group.certificates.length}</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Provider Credentials Modal */}
      {activeGroup &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${activeGroup.provider} certifications`}
            onClick={handleCloseModal}
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-in fade-in"
          >
            <div
              ref={dialogRef}
              tabIndex={-1}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl rounded-2xl border border-[#262d40] bg-[#0c0e16] card-bevel p-4 sm:p-6 shadow-2xl max-h-[85vh] flex flex-col focus:outline-none"
            >
              <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] pb-4 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <BrandLogo
                    name={activeGroup.provider}
                    size={44}
                    badgeVariant="glass"
                    showGlow
                    className="shrink-0"
                  />
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 font-semibold block">
                      Credential Stack
                    </span>
                    <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight mt-0.5 truncate">
                      {activeGroup.provider}
                    </h3>
                    <p className="text-xs font-mono text-zinc-400 mt-0.5">
                      {activeGroup.certificates.length} verified certifications
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCloseModal}
                  aria-label="Close certifications modal"
                  className="shrink-0 p-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] text-zinc-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative mt-4 flex-1 min-h-0 flex flex-col">
                <div
                  ref={modalListRef}
                  onScroll={updateScrollCue}
                  className="space-y-2.5 overflow-y-auto pr-1 pb-2"
                >
                  {activeGroup.certificates.map((cert) => {
                    const href = sanitizeExternalUrl(cert.url);
                    return (
                      <div
                        key={cert.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] hover:border-white/[0.14] px-3.5 py-3 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-zinc-100 leading-snug">
                            {cert.title}
                          </p>
                          <div className="flex items-center gap-2 mt-1 text-[11px] font-mono text-zinc-400">
                            <Award className="h-3 w-3 shrink-0" style={{ color: activeGroup.brandColor }} />
                            <span>{cert.issue_date || '2025'}</span>
                          </div>
                        </div>

                        {href ? (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 self-start sm:self-center shrink-0 rounded-lg border border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/20 px-2.5 py-1.5 text-xs font-mono text-cyan-300 transition-colors"
                          >
                            <span>Credential</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        ) : (
                          <span className="self-start sm:self-center shrink-0 text-[11px] font-mono text-zinc-500">
                            Verified
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {activeGroup && showScrollCue && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#0c0e16] via-[#0c0e16]/85 to-transparent flex items-end justify-center pb-0.5"
                  >
                    <span className="rounded-full border border-white/10 bg-[#121624]/95 px-2.5 py-0.5 text-[10px] font-mono text-zinc-400">
                      Scroll for more
                    </span>
                  </div>
                )}
              </div>

              <div className="pt-4 mt-4 border-t border-white/[0.08] flex justify-end shrink-0">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-white text-xs font-medium transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
