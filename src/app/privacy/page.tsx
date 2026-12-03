import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import {
  DEFAULT_SITE_LOCALE,
  DEFAULT_TWITTER_HANDLE,
  buildSubpageJsonLd,
} from '@/lib/seo';

const PRIVACY_DESCRIPTION =
  'Privacy Policy for Saran R developer portfolio (technosaran.me). Details on contact form storage in Neon PostgreSQL, HttpOnly admin session cookies, optional Google Analytics, and public developer metrics.';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: PRIVACY_DESCRIPTION,
  alternates: {
    canonical: '/privacy',
  },
  openGraph: {
    type: 'website',
    locale: DEFAULT_SITE_LOCALE,
    title: 'Privacy Policy | Saran R',
    description: PRIVACY_DESCRIPTION,
    url: '/privacy',
    siteName: 'Saran R | Developer Portfolio',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'Privacy Policy | Saran R Portfolio',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Privacy Policy | Saran R',
    description: PRIVACY_DESCRIPTION,
    creator: DEFAULT_TWITTER_HANDLE,
    site: DEFAULT_TWITTER_HANDLE,
    images: ['/twitter-image'],
  },
};

export default function PrivacyPage() {
  const jsonLd = buildSubpageJsonLd({
    path: '/privacy',
    title: 'Privacy Policy',
    description: PRIVACY_DESCRIPTION,
  });

  return (
    <div className="min-h-screen bg-[#08090f] text-zinc-100 selection:bg-cyan-500/25 selection:text-cyan-100">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <header className="border-b border-[#1b2132] bg-[#08090f]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-5 sm:px-8 h-14">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-zinc-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Saran R</span>
          </Link>

          <Link
            href="/terms"
            className="text-xs text-zinc-400 hover:text-zinc-100 transition-colors"
          >
            Terms and Conditions
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="space-y-3 border-b border-[#1e222d] pb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
            Privacy Policy
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-zinc-400">
            This policy explains how this personal developer portfolio owned by Saran R collects,
            processes, and protects information when you browse the site or submit an inquiry.
          </p>
          <p className="text-xs font-mono text-zinc-500">
            Effective Date: November 29, 2026
          </p>
        </div>

        <div className="divide-y divide-[#1a1e28]">
          <section className="py-6 space-y-2 max-w-2xl">
            <h2 className="text-base font-semibold text-zinc-100">
              1. Contact Form Submissions
            </h2>
            <p className="text-sm leading-relaxed text-zinc-300">
              When you submit the portfolio contact form, the details you provide (your name,
              optional email address, optional topic, and message) are sanitized as plain text
              and saved in the <code className="rounded bg-[#141720] px-1.5 py-0.5 font-mono text-xs text-zinc-200">guestbook_messages</code> table in Neon PostgreSQL.
            </p>
            <p className="text-sm leading-relaxed text-zinc-400">
              These records are used solely to review and reply to engineering, internship, or
              collaboration inquiries. Automated anti-spam checks (same-origin validation,
              honeypot filtering, and rate limiting) protect the endpoint
              without permanently storing visitor IP addresses in the messages table.
            </p>
          </section>

          <section className="py-6 space-y-2 max-w-2xl">
            <h2 className="text-base font-semibold text-zinc-100">
              2. Cookies and Administrator Sessions
            </h2>
            <p className="text-sm leading-relaxed text-zinc-300">
              Public portfolio pages do not set advertising or cross-site tracking cookies.
              Strictly necessary <code className="rounded bg-[#141720] px-1.5 py-0.5 font-mono text-xs text-zinc-200">HttpOnly</code> session cookies (<code className="rounded bg-[#141720] px-1.5 py-0.5 font-mono text-xs text-zinc-200">SameSite=Strict</code>) are issued exclusively for the private administrator portal (<code className="rounded bg-[#141720] px-1.5 py-0.5 font-mono text-xs text-zinc-200">/admin</code>) to verify authenticated site maintenance sessions.
            </p>
          </section>

          <section className="py-6 space-y-2 max-w-2xl">
            <h2 className="text-base font-semibold text-zinc-100">
              3. Optional Google Analytics
            </h2>
            <p className="text-sm leading-relaxed text-zinc-300">
              When enabled by the site owner via <code className="rounded bg-[#141720] px-1.5 py-0.5 font-mono text-xs text-zinc-200">NEXT_PUBLIC_GA_MEASUREMENT_ID</code>, Google Analytics (<code className="rounded bg-[#141720] px-1.5 py-0.5 font-mono text-xs text-zinc-200">gtag.js</code>) may collect aggregate traffic counts, referral sources, and page load metrics. When no measurement ID is configured, Google Analytics scripts are not loaded.
            </p>
          </section>

          <section className="py-6 space-y-2 max-w-2xl">
            <h2 className="text-base font-semibold text-zinc-100">
              4. Public GitHub and LeetCode Metrics
            </h2>
            <p className="text-sm leading-relaxed text-zinc-300">
              The portfolio activity section fetches publicly available profile statistics,
              repositories, and problem-solving counts for Saran R from GitHub (<code className="rounded bg-[#141720] px-1.5 py-0.5 font-mono text-xs text-zinc-200">technosaran</code>) and LeetCode (<code className="rounded bg-[#141720] px-1.5 py-0.5 font-mono text-xs text-zinc-200">techno_saran</code>). These read-only requests do not access visitor accounts or private credentials.
            </p>
          </section>

          <section className="py-6 space-y-2 max-w-2xl">
            <h2 className="text-base font-semibold text-zinc-100">
              5. Data Deletion and Contact
            </h2>
            <p className="text-sm leading-relaxed text-zinc-300">
              You may request access to or deletion of any contact submission you previously
              sent by emailing{' '}
              <a
                href="mailto:iamsaran.ai@gmail.com"
                className="text-emerald-400 underline decoration-emerald-500/40 underline-offset-4 hover:text-emerald-300"
              >
                iamsaran.ai@gmail.com
              </a>
              .
            </p>
          </section>
        </div>

        <footer className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-[#1e222d] pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/" className="hover:text-zinc-200 transition-colors">
              Back to Portfolio
            </Link>
            <Link href="/terms" className="hover:text-zinc-200 transition-colors">
              Terms and Conditions
            </Link>
          </div>
          <a
            href="mailto:iamsaran.ai@gmail.com"
            className="font-mono hover:text-zinc-200 transition-colors"
          >
            iamsaran.ai@gmail.com
          </a>
        </footer>
      </main>
    </div>
  );
}
