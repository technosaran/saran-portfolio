import type { Metadata } from 'next';
import Link from 'next/link';
import { Terminal, Home, Mail, ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: '404 | Page Not Found',
  description:
    'The requested page could not be found. Return to the Saran R engineering portfolio homepage.',
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#090a0f] flex flex-col items-center justify-center px-4 text-center text-zinc-100 selection:bg-emerald-500/20 selection:text-emerald-200 overflow-hidden">
      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 mb-6">
        <Terminal className="h-7 w-7" />
      </div>

      <div className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-mono font-medium text-emerald-300 mb-4">
        <span>ERROR 404 // RESOURCE_NOT_FOUND</span>
      </div>

      <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
        Page Not Found
      </h1>

      <p className="mt-3 text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
        The requested page does not exist or has been relocated. Try returning to the homepage or getting in touch directly.
      </p>

      <div className="mt-8 flex flex-col sm:flex-row items-center gap-3">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 px-5 py-2.5 text-xs font-bold text-zinc-950 transition-colors"
        >
          <Home className="h-3.5 w-3.5" />
          <span>Return to Homepage</span>
        </Link>

        <a
          href="mailto:iamsaran.ai@gmail.com"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#1f2432] bg-[#0f1118] hover:bg-[#151924] hover:border-emerald-500/40 px-5 py-2.5 text-xs font-medium text-zinc-200 transition-colors"
        >
          <Mail className="h-3.5 w-3.5 text-emerald-400" />
          <span>Get in Touch</span>
        </a>
      </div>

      <div className="mt-8 flex items-center gap-4 text-xs text-zinc-400">
        <Link
          href="/privacy"
          className="inline-flex items-center gap-1.5 hover:text-emerald-400 transition-colors"
        >
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
          <span>Privacy Policy</span>
        </Link>
        <span className="text-zinc-600" aria-hidden="true">
          ·
        </span>
        <Link href="/terms" className="hover:text-emerald-400 transition-colors">
          Terms and Conditions
        </Link>
      </div>
    </div>
  );
}
