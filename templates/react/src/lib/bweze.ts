import { createClient } from '@bweze/platform';

let browserClient: ReturnType<typeof createClient> | null = null;

export function getBwezeConfig() {
  const baseUrl = import.meta.env.VITE_BWEZE_URL?.trim();
  const anonKey = import.meta.env.VITE_BWEZE_ANON_KEY?.trim();

  return {
    baseUrl: baseUrl ?? '',
    anonKey: anonKey ?? '',
    isConfigured: Boolean(baseUrl),
  };
}

export function createBwezeClient() {
  const { baseUrl, anonKey } = getBwezeConfig();

  if (!baseUrl || !anonKey) {
    throw new Error(
      'Missing BWEZE configuration. Set VITE_BWEZE_URL and VITE_BWEZE_ANON_KEY.',
    );
  }

  return createClient({ baseUrl, anonKey });
}

export function getBwezeClient() {
  if (!browserClient) {
    browserClient = createBwezeClient();
  }

  return browserClient;
}
