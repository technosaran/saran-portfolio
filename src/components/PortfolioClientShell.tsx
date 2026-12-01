'use client';

import React, { ReactNode } from 'react';
import Navbar from './Navbar';
import { ToastProvider } from './Toast';
import RealtimePortfolioProvider, { useRealtimeData, PortfolioData } from './RealtimePortfolioProvider';

interface PortfolioClientShellProps {
  initialData: PortfolioData;
  children: ReactNode;
}

function PortfolioClientShellInner({ children }: { children: ReactNode }) {
  const { profile } = useRealtimeData();

  return (
    <ToastProvider>
      <div className="relative min-h-screen bg-[#090a0f] text-zinc-100 selection:bg-emerald-500/20 selection:text-emerald-200">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[120] focus:rounded-lg focus:bg-emerald-400 focus:px-3 focus:py-2 focus:text-xs focus:font-bold focus:text-zinc-950"
        >
          Skip to main content
        </a>

        {/* Sticky Modern Navbar with Live Realtime Profile */}
        <Navbar profile={profile} />

        {/* Page Content */}
        <main id="main-content">
          {children}
        </main>
      </div>
    </ToastProvider>
  );
}

export default function PortfolioClientShell({ initialData, children }: PortfolioClientShellProps) {
  return (
    <RealtimePortfolioProvider initialData={initialData}>
      <PortfolioClientShellInner>
        {children}
      </PortfolioClientShellInner>
    </RealtimePortfolioProvider>
  );
}
