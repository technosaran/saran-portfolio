'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { RefreshCw, ArrowLeft } from 'lucide-react';

export default function GlobalRouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[APP ERROR BOUNDARY]', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#08090f] flex flex-col items-center justify-center px-5 text-center text-zinc-100">
      <div className="max-w-md space-y-4">
        <p className="text-xs font-mono text-rose-400">Unexpected Error</p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-50">
          Something went wrong
        </h1>
        <p className="text-sm text-zinc-400 leading-relaxed">
          An unexpected error occurred while rendering this view. You can retry or return to the homepage.
        </p>

        <div className="pt-2 flex flex-wrap items-center justify-center gap-3 text-sm">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-gradient-to-r from-cyan-400 to-emerald-400 hover:brightness-110 text-zinc-950 px-4 py-2 text-xs font-semibold transition-all cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Try again</span>
          </button>

          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#242c44] bg-[#0e111b] hover:border-cyan-400/50 hover:text-cyan-200 px-4 py-2 text-xs font-medium text-zinc-200 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
