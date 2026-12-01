'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  ReactNode,
} from 'react';
import { Profile, Project, Skill, Experience, Certificate } from '@/lib/neon/db';

export interface PortfolioData {
  profile: Profile;
  projects: Project[];
  skills: Skill[];
  experience: Experience[];
  certificates: Certificate[];
  dataSource?: 'database' | 'fallback';
}

interface RealtimeContextType extends PortfolioData {
  isRealtimeConnected: boolean;
  dataSource: 'database' | 'fallback';
  lastUpdated: number;
  refreshNow: () => Promise<void>;
}

const RealtimeContext = createContext<RealtimeContextType | null>(null);

export function useRealtimeData() {
  const context = useContext(RealtimeContext);
  if (!context) {
    throw new Error('useRealtimeData must be used within RealtimePortfolioProvider');
  }
  return context;
}

function buildDataSignature(d: Omit<PortfolioData, 'dataSource'>): string {
  try {
    return JSON.stringify({
      profile: d.profile,
      projects: d.projects,
      skills: d.skills,
      experience: d.experience,
      certificates: d.certificates,
    });
  } catch {
    return '';
  }
}

interface RealtimePortfolioProviderProps {
  initialData: PortfolioData;
  children: ReactNode;
}

export default function RealtimePortfolioProvider({
  initialData,
  children,
}: RealtimePortfolioProviderProps) {
  const [data, setData] = useState<PortfolioData>(initialData);
  const [dataSource, setDataSource] = useState<'database' | 'fallback'>(
    initialData.dataSource || 'fallback'
  );
  const [sseConnected, setSseConnected] = useState<boolean>(false);
  const [lastUpdated, setLastUpdated] = useState<number>(0);

  const signatureRef = useRef<string>(buildDataSignature(initialData));
  const initialProfileRef = useRef<Profile>(initialData.profile);
  const isRefreshingRef = useRef<boolean>(false);
  const pendingRefreshRef = useRef<boolean>(false);

  // Pull latest data from un-cached live API, coalescing concurrent triggers
  const refreshNow = useCallback(async () => {
    if (isRefreshingRef.current) {
      pendingRefreshRef.current = true;
      return;
    }

    isRefreshingRef.current = true;
    try {
      do {
        pendingRefreshRef.current = false;
        const res = await fetch(`/api/portfolio/data?live=1&t=${Date.now()}`, {
          cache: 'no-store',
          headers: { 'Cache-Control': 'no-cache' },
        });
        if (!res.ok) continue;
        const json = await res.json();
        if (json.success && json.data) {
          if (json.source === 'database' || json.source === 'fallback') {
            setDataSource(json.source);
          }
          const nextData: PortfolioData = {
            profile: json.data.profile || initialProfileRef.current,
            projects: json.data.projects || [],
            skills: json.data.skills || [],
            experience: json.data.experience || [],
            certificates: json.data.certificates || [],
            dataSource: json.source,
          };
          const nextSignature = buildDataSignature(nextData);
          if (nextSignature !== signatureRef.current) {
            signatureRef.current = nextSignature;
            setData(nextData);
            setLastUpdated(Date.now());
          }
        }
      } while (pendingRefreshRef.current);
    } catch {
      // Preserve existing snapshot cleanly on transient network errors
    } finally {
      isRefreshingRef.current = false;
    }
  }, []);

  // Immediate mount sync (async callback) to bypass any stale ISR/CDN HTML snapshot
  useEffect(() => {
    const timer = setTimeout(() => {
      void refreshNow();
    }, 0);
    return () => clearTimeout(timer);
  }, [refreshNow]);

  // Real-time SSE stream + BroadcastChannel + visibility/focus sync
  useEffect(() => {
    let eventSource: EventSource | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let broadcastChannel: BroadcastChannel | null = null;
    let disposed = false;
    let hasConnectedOnce = false;

    const connectSse = () => {
      if (disposed || typeof EventSource === 'undefined') return;
      try {
        eventSource = new EventSource('/api/portfolio/stream');

        eventSource.onopen = () => {
          setSseConnected(true);
          if (hasConnectedOnce) {
            void refreshNow();
          }
          hasConnectedOnce = true;
        };

        eventSource.onmessage = (event) => {
          try {
            const payload = JSON.parse(event.data);
            if (payload.type === 'connected') {
              setSseConnected(true);
            } else if (payload.type === 'update') {
              void refreshNow();
            }
          } catch {
            // ignore parse errors
          }
        };

        eventSource.onerror = () => {
          setSseConnected(false);
          if (eventSource && eventSource.readyState === EventSource.CLOSED && !disposed) {
            eventSource.close();
            eventSource = null;
            if (!reconnectTimer) {
              reconnectTimer = setTimeout(() => {
                reconnectTimer = null;
                connectSse();
              }, 3_000);
            }
          }
        };
      } catch {
        setSseConnected(false);
      }
    };

    connectSse();

    // Same-browser instant updates from /admin tabs via BroadcastChannel
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        broadcastChannel = new BroadcastChannel('portfolio_realtime_channel');
        broadcastChannel.onmessage = (event) => {
          if (event.data?.type === 'portfolio_updated') {
            void refreshNow();
          }
        };
      } catch {
        // ignore BroadcastChannel fallback
      }
    }

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void refreshNow();
      }
    };
    const handleFocus = () => {
      void refreshNow();
    };

    window.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleFocus);

    return () => {
      disposed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (eventSource) eventSource.close();
      if (broadcastChannel) broadcastChannel.close();
      window.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleFocus);
    };
  }, [refreshNow]);

  // Adaptive backup poll while tab is visible (fast when SSE is down, gentle safety net when connected)
  useEffect(() => {
    const intervalMs = sseConnected ? 15_000 : 4_000;
    const pollInterval = setInterval(() => {
      if (typeof document === 'undefined' || document.visibilityState === 'visible') {
        void refreshNow();
      }
    }, intervalMs);

    return () => clearInterval(pollInterval);
  }, [sseConnected, refreshNow]);

  const isRealtimeConnected = dataSource === 'database' && sseConnected;

  return (
    <RealtimeContext.Provider
      value={{
        ...data,
        dataSource,
        isRealtimeConnected,
        lastUpdated,
        refreshNow,
      }}
    >
      {children}
    </RealtimeContext.Provider>
  );
}
