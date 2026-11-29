import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, FileText, Code2, ShieldAlert, Globe, Mail, Lock } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Terms and Conditions',
  description:
    'Terms and Conditions for using the Saran R engineering portfolio (technosaran.me), covering intellectual property, open-source project licenses, acceptable use, and external links.',
  alternates: {
    canonical: '/terms',
  },
};

export default function TermsPage() {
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
            href="/privacy"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#1f2432] bg-[#0f1118] px-3.5 py-2 text-xs font-mono text-zinc-300 transition-colors hover:border-emerald-500/40 hover:text-emerald-300"
          >
            <Lock className="h-3.5 w-3.5 text-emerald-400" />
            <span>Privacy Policy</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="space-y-4 border-b border-[#1b1f2b] pb-8">
          <div className="inline-flex items-center gap-2 rounded-lg border border-[#10b981]/30 bg-[#10b981]/10 px-3 py-1 text-[11px] font-mono font-medium text-emerald-300">
            <span>TERMS OF USE // TECHNOSARAN.ME</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Terms and Conditions
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-zinc-400">
            By accessing this portfolio website operated by Saran R, you agree to the following
            terms governing informational use, intellectual property, and external services.
          </p>
          <p className="text-xs font-mono text-zinc-500">
            Effective Date: November 29, 2026
          </p>
        </div>

        <div className="mt-8 space-y-5">
          <section className="rounded-xl border border-[#1f2432] bg-[#0f1118] p-6">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#10b981]/30 bg-[#10b981]/10 text-emerald-400">
                <FileText className="h-4 w-4" />
              </div>
              <div className="space-y-2">
                <h2 className="text-base font-semibold text-white">
                  1. Portfolio Purpose and Scope
                </h2>
                <p className="text-sm leading-relaxed text-zinc-300">
                  This website serves as an engineering portfolio presenting projects, technical
                  skills, academic background, certifications, and public coding activity for Saran
                  R. Content is provided for informational and professional evaluation purposes.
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
                  2. Intellectual Property and Open-Source Code
                </h2>
                <p className="text-sm leading-relaxed text-zinc-300">
                  Original written copy, layout architecture, and custom visual assets on this site
                  are the property of Saran R unless stated otherwise. Source code repositories
                  linked on GitHub remain subject to the individual open-source license specified
                  within each repository.
                </p>
                <p className="text-sm leading-relaxed text-zinc-400">
                  Third-party technology names, logos, and certification marks remain the property
                  of their respective owners and are referenced strictly to describe technical
                  experience and verified credentials.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-[#1f2432] bg-[#0f1118] p-6">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#10b981]/30 bg-[#10b981]/10 text-emerald-400">
                <ShieldAlert className="h-4 w-4" />
              </div>
              <div className="space-y-2">
                <h2 className="text-base font-semibold text-white">
                  3. Acceptable Use
                </h2>
                <p className="text-sm leading-relaxed text-zinc-300">
                  You agree not to misuse the contact form, attempt unauthorized access to the{' '}
                  <code className="rounded bg-[#161925] px-1.5 py-0.5 font-mono text-xs text-zinc-200">/admin</code>{' '}
                  portal or API endpoints, bypass rate limits, or submit automated spam, malicious
                  scripts, or unlawful content.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-[#1f2432] bg-[#0f1118] p-6">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#10b981]/30 bg-[#10b981]/10 text-emerald-400">
                <Globe className="h-4 w-4" />
              </div>
              <div className="space-y-2">
                <h2 className="text-base font-semibold text-white">
                  4. External Links and Availability
                </h2>
                <p className="text-sm leading-relaxed text-zinc-300">
                  This site links to external services including GitHub, LinkedIn, LeetCode,
                  deployed project demos, and third-party credential records. Those platforms are
                  governed by their own terms and availability, and portfolio data or live activity
                  metrics are provided on an &quot;as is&quot; basis without uptime warranty.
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
                  5. Privacy and Questions
                </h2>
                <p className="text-sm leading-relaxed text-zinc-300">
                  Data handling practices for contact inquiries, session cookies, and optional
                  analytics are detailed in the{' '}
                  <Link
                    href="/privacy"
                    className="font-medium text-emerald-400 underline decoration-emerald-500/40 underline-offset-4 transition-colors hover:text-emerald-300"
                  >
                    Privacy Policy
                  </Link>
                  . For questions regarding these terms, contact{' '}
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
            <Link href="/privacy" className="text-zinc-300 transition-colors hover:text-emerald-400">
              Privacy Policy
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
