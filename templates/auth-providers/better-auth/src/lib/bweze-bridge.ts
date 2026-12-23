'use client';

import { createClient, type BwezeClient } from '@bweze/platform';
import { useEffect, useMemo, useState } from 'react';
import { authClient } from './auth-client';

const REFRESH_INTERVAL_MS = 50 * 60 * 1000; // 50 min for the 1h bridge JWT

// Long-lived BWEZE client for Client Components, refreshed from the Better
// Auth session. Fetches /api/bweze-token (same origin, so the Better Auth
// cookie goes along) and hands the HS256 JWT to the SDK, so database,
// storage, functions, AI, email and realtime all act as the signed-in user.
export function useBwezeClient(): { client: BwezeClient; isReady: boolean } {
  const session = authClient.useSession();
  const [isReady, setIsReady] = useState(false);

  const client = useMemo(
    () =>
      createClient({
        baseUrl: process.env.NEXT_PUBLIC_BWEZE_URL!,
        anonKey: process.env.NEXT_PUBLIC_BWEZE_ANON_KEY!,
      }),
    [],
  );

  useEffect(() => {
    if (!session.data?.user) {
      client.setAccessToken(null);
      setIsReady(false);
      return;
    }

    let cancelled = false;
    const refresh = async () => {
      try {
        const res = await fetch('/api/bweze-token', { credentials: 'same-origin' });
        if (!res.ok) throw new Error(`bridge ${res.status}`);
        const { token } = (await res.json()) as { token?: string };
        if (cancelled) return;
        if (typeof token !== 'string' || !token) throw new Error('bridge: no token in response');
        client.setAccessToken(token);
        setIsReady(true);
      } catch {
        if (cancelled) return;
        client.setAccessToken(null);
        setIsReady(false);
      }
    };

    void refresh();
    const id = setInterval(() => void refresh(), REFRESH_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [client, session.data?.user]);

  return { client, isReady };
}
