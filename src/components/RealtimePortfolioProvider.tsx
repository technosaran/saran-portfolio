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
  const initialSourceRef = useRef<'database' | 'fallback'>(
    initialData.dataSource || 'fallback'
  );
  const isRefreshingRef = useRef<boolean>(false);
  const pendingRefreshRef = useRef<boolean>(false);
  const pendingLiveRef = useRef<boolean>(false);
  const lastSyncAtRef = useRef<number>(0);

  // Pull latest data from portfolio API, coalescing concurrent triggers
  const fetchLatest = useCallback(async (live = true) => {
    if (isRefreshingRef.current) {
      pendingRefreshRef.current = true;
      if (live) pendingLiveRef.current = true;
      return;
    }

    isRefreshingRef.current = true;
    let useLive = live;
    try {
      do {
        pendingRefreshRef.current = false;
        pendingLiveRef.current = false;
        const url = useLive ? `/api/portfolio/data?live=1&t=${Date.now()}` : '/api/portfolio/data';
        const res = await fetch(url, {
          cache: useLive ? 'no-store' : 'default',
          ...(useLive ? { headers: { 'Cache-Control': 'no-cache' } } : {}),
        });
        if (!res.ok) continue;
        const json = await res.json();
        lastSyncAtRef.current = Date.now();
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
        useLive = pendingLiveRef.current;
      } while (pendingRefreshRef.current);
    } catch {
      // Preserve existing snapshot cleanly on transient network errors
    } finally {
      isRefreshingRef.current = false;
    }
  }, []);

  const refreshNow = useCallback(async () => {
    await fetchLatest(true);
  }, [fetchLatest]);

  // Only sync immediately on mount if SSR had to serve fallback data
  useEffect(() => {
    if (initialSourceRef.current !== 'fallback') return;
    const timer = setTimeout(() => {
      void fetchLatest(true);
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchLatest]);

  // Same-browser BroadcastChannel + throttled visibility sync; avoid persistent public SSE connections by default
  useEffect(() => {
    if (lastSyncAtRef.current === 0) {
      lastSyncAtRef.current = Date.now();
    }
    let eventSource: EventSource | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let broadcastChannel: BroadcastChannel | null = null;
    let disposed = false;
    let hasConnectedOnce = false;
    let reconnectAttempts = 0;
    const MAX_RECONNECT_ATTEMPTS = 3;
    const MIN_VISIBILITY_SYNC_MS = 60_000;
    const enablePublicSse = process.env.NEXT_PUBLIC_ENABLE_PUBLIC_SSE === 'true';

    const connectSse = () => {
      if (!enablePublicSse || disposed || typeof EventSource === 'undefined') return;
      try {
        eventSource = new EventSource('/api/portfolio/stream');

        eventSource.onopen = () => {
          setSseConnected(true);
          reconnectAttempts = 0;
          if (hasConnectedOnce) {
            void fetchLatest(true);
          }
          hasConnectedOnce = true;
        };

        eventSource.onmessage = (event) => {
          try {
            const payload = JSON.parse(event.data);
            if (payload.type === 'connected') {
              setSseConnected(true);
            } else if (payload.type === 'update') {
              void fetchLatest(true);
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
            if (!reconnectTimer && reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
              reconnectAttempts += 1;
              const delayMs = 10_000 * reconnectAttempts;
              reconnectTimer = setTimeout(() => {
                reconnectTimer = null;
                connectSse();
              }, delayMs);
            }
          }
        };
      } catch {
        setSseConnected(false);
      }
    };

    if (enablePublicSse) {
      connectSse();
    }

    // Same-browser instant updates from /admin tabs via BroadcastChannel
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        broadcastChannel = new BroadcastChannel('portfolio_realtime_channel');
        broadcastChannel.onmessage = (event) => {
          if (event.data?.type === 'portfolio_updated') {
            void fetchLatest(true);
          }
        };
      } catch {
        // ignore BroadcastChannel fallback
      }
    }

    const handleVisibility = () => {
      if (
        document.visibilityState === 'visible' &&
        Date.now() - lastSyncAtRef.current >= MIN_VISIBILITY_SYNC_MS
      ) {
        void fetchLatest(false);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      disposed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (eventSource) eventSource.close();
      if (broadcastChannel) broadcastChannel.close();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [fetchLatest]);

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
