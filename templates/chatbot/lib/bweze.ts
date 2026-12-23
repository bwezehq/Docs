import { createClient } from '@bweze/platform';
import { DEFAULT_MODEL } from '@/lib/constants';

let serverClient: ReturnType<typeof createClient> | null = null;

export const DEFAULT_SYSTEM_PROMPT =
  'You are a thoughtful assistant inside a product-grade web chatbot. Be concise, helpful, and clear.';

export function getConfiguredModel() {
  return process.env.BWEZE_AI_MODEL?.trim() || DEFAULT_MODEL;
}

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
  if (!serverClient) {
    serverClient = createBwezeServerClient();
  }

  return serverClient;
}
