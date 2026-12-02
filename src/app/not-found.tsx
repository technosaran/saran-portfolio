import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Page Not Found',
  description:
    'The requested page could not be found. Return to the Saran R developer portfolio homepage.',
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#08090f] flex flex-col items-center justify-center px-5 text-center text-zinc-100">
      <div className="max-w-md space-y-4">
        <p className="text-xs font-mono text-cyan-400">404 · Not Found</p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-50">
          Page not found
        </h1>
        <p className="text-sm text-zinc-400 leading-relaxed">
          The page you requested does not exist or has moved.
        </p>

        <div className="pt-2 flex flex-wrap items-center justify-center gap-4 text-sm">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-400 to-emerald-400 hover:brightness-110 text-zinc-950 px-4 py-2 text-xs font-semibold transition-all"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to home</span>
          </Link>
          <a
            href="mailto:iamsaran.ai@gmail.com"
            className="inline-flex min-h-[44px] items-center px-2 text-xs sm:text-sm text-zinc-300 hover:text-emerald-400 underline decoration-zinc-700 underline-offset-4"
          >
            Contact Saran
          </a>
        </div>
      </div>
    </div>
  );
}
