'use client';

import React, { ReactNode } from 'react';
import Navbar from './Navbar';
import { ToastProvider } from './Toast';
import RealtimePortfolioProvider, { PortfolioData } from './RealtimePortfolioProvider';

interface PortfolioClientShellProps {
  initialData: PortfolioData;
  children: ReactNode;
}

function PortfolioClientShellInner({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <div className="relative min-h-screen bg-[#0b0c10] text-zinc-100 selection:bg-emerald-500/20 selection:text-emerald-100">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[120] focus:rounded focus:bg-emerald-400 focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-zinc-950"
        >
          Skip to main content
        </a>

        <Navbar />

        <main id="main-content" className="pt-16">{children}</main>
      </div>
    </ToastProvider>
  );
}

export default function PortfolioClientShell({ initialData, children }: PortfolioClientShellProps) {
  return (
    <RealtimePortfolioProvider initialData={initialData}>
      <PortfolioClientShellInner>{children}</PortfolioClientShellInner>
    </RealtimePortfolioProvider>
  );
}
