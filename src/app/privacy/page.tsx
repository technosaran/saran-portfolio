import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Database, ShieldCheck, BarChart3, Code2, Mail, Scale } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Privacy Policy for Saran R engineering portfolio (technosaran.me). Details on contact form storage in Neon PostgreSQL, HttpOnly admin session cookies, optional Google Analytics, and public developer metrics.',
  alternates: {
    canonical: '/privacy',
  },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#090a0f] text-zinc-100 selection:bg-emerald-500/20 selection:text-emerald-200">
      <header className="border-b border-[#1b1f2b] bg-[#090a0f]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#1f2432] bg-[#0f1118] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-emerald-500/40 hover:text-emerald-300"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-emerald-400" />
            <span>Back to Portfolio</span>
          </Link>

          <Link
            href="/terms"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#1f2432] bg-[#0f1118] px-3.5 py-2 text-xs font-mono text-zinc-300 transition-colors hover:border-emerald-500/40 hover:text-emerald-300"
          >
            <Scale className="h-3.5 w-3.5 text-emerald-400" />
            <span>Terms and Conditions</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="space-y-4 border-b border-[#1b1f2b] pb-8">
          <div className="inline-flex items-center gap-2 rounded-lg border border-[#10b981]/30 bg-[#10b981]/10 px-3 py-1 text-[11px] font-mono font-medium text-emerald-300">
            <span>PRIVACY DISCLOSURE // TECHNOSARAN.ME</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-zinc-400">
            This policy explains how this personal engineering portfolio owned by Saran R collects,
            processes, and protects information when you browse the site or submit an inquiry.
          </p>
          <p className="text-xs font-mono text-zinc-500">
            Effective Date: November 29, 2026
          </p>
        </div>

        <div className="mt-8 space-y-5">
          <section className="rounded-xl border border-[#1f2432] bg-[#0f1118] p-6">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#10b981]/30 bg-[#10b981]/10 text-emerald-400">
                <Database className="h-4 w-4" />
              </div>
              <div className="space-y-2">
                <h2 className="text-base font-semibold text-white">
                  1. Contact Form Submissions
                </h2>
                <p className="text-sm leading-relaxed text-zinc-300">
                  When you submit the portfolio contact form, the details you provide (your name,
                  optional email address, optional topic, and message) are sanitized as plain text
                  and saved in the <code className="rounded bg-[#161925] px-1.5 py-0.5 font-mono text-xs text-emerald-300">guestbook_messages</code> table in Neon PostgreSQL.
                </p>
                <p className="text-sm leading-relaxed text-zinc-400">
                  These records are used solely to review and reply to engineering, internship, or
                  collaboration inquiries. Automated anti-spam checks (same-origin validation,
                  honeypot filtering, and transient in-memory IP rate limiting) protect the endpoint
                  without permanently storing visitor IP addresses in the messages table.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-[#1f2432] bg-[#0f1118] p-6">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#10b981]/30 bg-[#10b981]/10 text-emerald-400">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div className="space-y-2">
                <h2 className="text-base font-semibold text-white">
                  2. Cookies and Administrator Sessions
                </h2>
                <p className="text-sm leading-relaxed text-zinc-300">
                  Public portfolio pages do not set advertising or cross-site tracking cookies.
                  Strictly necessary <code className="rounded bg-[#161925] px-1.5 py-0.5 font-mono text-xs text-emerald-300">HttpOnly</code> session cookies (<code className="rounded bg-[#161925] px-1.5 py-0.5 font-mono text-xs text-emerald-300">SameSite=Strict</code>) are issued exclusively for the private administrator portal (<code className="rounded bg-[#161925] px-1.5 py-0.5 font-mono text-xs text-zinc-200">/admin</code>) to verify authenticated site maintenance sessions.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-[#1f2432] bg-[#0f1118] p-6">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#10b981]/30 bg-[#10b981]/10 text-emerald-400">
                <BarChart3 className="h-4 w-4" />
              </div>
              <div className="space-y-2">
                <h2 className="text-base font-semibold text-white">
                  3. Optional Google Analytics
                </h2>
                <p className="text-sm leading-relaxed text-zinc-300">
                  When enabled by the site owner via <code className="rounded bg-[#161925] px-1.5 py-0.5 font-mono text-xs text-emerald-300">NEXT_PUBLIC_GA_MEASUREMENT_ID</code>, Google Analytics (<code className="rounded bg-[#161925] px-1.5 py-0.5 font-mono text-xs text-zinc-200">gtag.js</code>) may collect aggregate traffic counts, referral sources, and page load metrics. When no measurement ID is configured, Google Analytics scripts are not loaded.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-[#1f2432] bg-[#0f1118] p-6">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#10b981]/30 bg-[#10b981]/10 text-emerald-400">
                <Code2 className="h-4 w-4" />
              </div>
              <div className="space-y-2">
                <h2 className="text-base font-semibold text-white">
                  4. Public GitHub and LeetCode Metrics
                </h2>
                <p className="text-sm leading-relaxed text-zinc-300">
                  The portfolio activity section fetches publicly available profile statistics,
                  repositories, and problem-solving counts for Saran R from GitHub (<code className="rounded bg-[#161925] px-1.5 py-0.5 font-mono text-xs text-zinc-200">technosaran</code>) and LeetCode (<code className="rounded bg-[#161925] px-1.5 py-0.5 font-mono text-xs text-zinc-200">Saran-R</code>). These read-only requests do not access visitor accounts or private credentials.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-[#1f2432] bg-[#0f1118] p-6">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#10b981]/30 bg-[#10b981]/10 text-emerald-400">
                <Mail className="h-4 w-4" />
              </div>
              <div className="space-y-2">
                <h2 className="text-base font-semibold text-white">
                  5. Data Deletion and Contact
                </h2>
                <p className="text-sm leading-relaxed text-zinc-300">
                  You may request access to or deletion of any contact submission you previously
                  sent by emailing{' '}
                  <a
                    href="mailto:iamsaran.ai@gmail.com"
                    className="font-medium text-emerald-400 underline decoration-emerald-500/40 underline-offset-4 transition-colors hover:text-emerald-300"
                  >
                    iamsaran.ai@gmail.com
                  </a>
                  .
                </p>
              </div>
            </div>
          </section>
        </div>

        <footer className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#1b1f2b] pt-6 text-xs text-zinc-400 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/" className="text-zinc-300 transition-colors hover:text-emerald-400">
              Back to Portfolio
            </Link>
            <Link href="/terms" className="text-zinc-300 transition-colors hover:text-emerald-400">
              Terms and Conditions
            </Link>
          </div>
          <a
            href="mailto:iamsaran.ai@gmail.com"
            className="font-mono text-emerald-400 transition-colors hover:text-emerald-300"
          >
            iamsaran.ai@gmail.com
          </a>
        </footer>
      </main>
    </div>
  );
}
