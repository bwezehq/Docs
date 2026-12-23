import { createClient } from '@bweze/platform';

let serverClient: ReturnType<typeof createClient> | null = null;
let serverClientConfig: { baseUrl: string; anonKey: string } | null = null;

function getBwezeConfig() {
  const baseUrl = process.env.NEXT_PUBLIC_BWEZE_URL;
  const anonKey = process.env.NEXT_PUBLIC_BWEZE_ANON_KEY;

  if (!baseUrl || !anonKey) {
    throw new Error(
      'Missing BWEZE configuration. Set NEXT_PUBLIC_BWEZE_URL and NEXT_PUBLIC_BWEZE_ANON_KEY.',
    );
  }

  return { baseUrl, anonKey };
}

export function createBwezeServerClient(options?: { accessToken?: string }) {
  const { baseUrl, anonKey } = getBwezeConfig();

  return createClient({
    baseUrl,
    anonKey,
    isServerMode: true,
    ...(options?.accessToken
      ? { edgeFunctionToken: options.accessToken }
      : {}),
  });
}

export function getBwezeServerClient() {
  const config = getBwezeConfig();

  // IMPORTANT:
  // Avoid caching a client built with an outdated anonKey/baseUrl.
  // When you change .env.local during development, Next.js HMR may not fully
  // restart the server process, causing auth to fail with:
  // "Failed to get authentication configuration".
  if (
    !serverClient ||
    !serverClientConfig ||
    serverClientConfig.baseUrl !== config.baseUrl ||
    serverClientConfig.anonKey !== config.anonKey
  ) {
    serverClient = createBwezeServerClient();
    serverClientConfig = config;
  }

  return serverClient;
}
