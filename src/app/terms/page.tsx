import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import {
  DEFAULT_SITE_LOCALE,
  DEFAULT_TWITTER_HANDLE,
  buildSubpageJsonLd,
} from '@/lib/seo';

const TERMS_DESCRIPTION =
  'Terms and Conditions for using the Saran R developer portfolio (technosaran.me), covering intellectual property, open-source project licenses, acceptable use, and external links.';

export const metadata: Metadata = {
  title: 'Terms and Conditions',
  description: TERMS_DESCRIPTION,
  alternates: {
    canonical: '/terms',
  },
  openGraph: {
    type: 'website',
    locale: DEFAULT_SITE_LOCALE,
    title: 'Terms and Conditions | Saran R',
    description: TERMS_DESCRIPTION,
    url: '/terms',
    siteName: 'Saran R | Developer Portfolio',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'Terms and Conditions | Saran R Portfolio',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Terms and Conditions | Saran R',
    description: TERMS_DESCRIPTION,
    creator: DEFAULT_TWITTER_HANDLE,
    site: DEFAULT_TWITTER_HANDLE,
    images: ['/twitter-image'],
  },
};

export default function TermsPage() {
  const jsonLd = buildSubpageJsonLd({
    path: '/terms',
    title: 'Terms and Conditions',
    description: TERMS_DESCRIPTION,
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
            href="/privacy"
            className="text-xs text-zinc-400 hover:text-zinc-100 transition-colors"
          >
            Privacy Policy
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="space-y-3 border-b border-[#1e222d] pb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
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

        <div className="divide-y divide-[#1a1e28]">
          <section className="py-6 space-y-2 max-w-2xl">
            <h2 className="text-base font-semibold text-zinc-100">
              1. Portfolio Purpose and Scope
            </h2>
            <p className="text-sm leading-relaxed text-zinc-300">
              This website serves as a developer portfolio presenting projects, technical
              skills, academic background, certifications, and public coding activity for Saran
              R. Content is provided for informational and professional evaluation purposes.
            </p>
          </section>

          <section className="py-6 space-y-2 max-w-2xl">
            <h2 className="text-base font-semibold text-zinc-100">
              2. Intellectual Property and Open-Source Code
            </h2>
            <p className="text-sm leading-relaxed text-zinc-300">
              Original written copy, layout structure, and custom assets on this site
              are the property of Saran R unless stated otherwise. Source code repositories
              linked on GitHub remain subject to the individual open-source license specified
              within each repository.
            </p>
            <p className="text-sm leading-relaxed text-zinc-400">
              Third-party technology names, marks, and course titles remain the property
              of their respective owners and are referenced strictly to describe technical
              experience and coursework.
            </p>
          </section>

          <section className="py-6 space-y-2 max-w-2xl">
            <h2 className="text-base font-semibold text-zinc-100">
              3. Acceptable Use
            </h2>
            <p className="text-sm leading-relaxed text-zinc-300">
              You agree not to misuse the contact form, attempt unauthorized access to the{' '}
              <code className="rounded bg-[#141720] px-1.5 py-0.5 font-mono text-xs text-zinc-200">/admin</code>{' '}
              portal or API endpoints, bypass rate limits, or submit automated spam, malicious
              scripts, or unlawful content.
            </p>
          </section>

          <section className="py-6 space-y-2 max-w-2xl">
            <h2 className="text-base font-semibold text-zinc-100">
              4. External Links and Availability
            </h2>
            <p className="text-sm leading-relaxed text-zinc-300">
              This site links to external services including GitHub, LinkedIn, LeetCode,
              and deployed project demos. Those platforms are
              governed by their own terms and availability, and portfolio data or live activity
              metrics are provided on an &quot;as is&quot; basis without uptime warranty.
            </p>
          </section>

          <section className="py-6 space-y-2 max-w-2xl">
            <h2 className="text-base font-semibold text-zinc-100">
              5. Privacy and Questions
            </h2>
            <p className="text-sm leading-relaxed text-zinc-300">
              Data handling practices for contact inquiries, session cookies, and optional
              analytics are detailed in the{' '}
              <Link
                href="/privacy"
                className="text-emerald-400 underline decoration-emerald-500/40 underline-offset-4 hover:text-emerald-300"
              >
                Privacy Policy
              </Link>
              . For questions regarding these terms, contact{' '}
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
            <Link href="/privacy" className="hover:text-zinc-200 transition-colors">
              Privacy Policy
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
