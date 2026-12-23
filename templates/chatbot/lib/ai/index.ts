import type { AIProvider } from '@/lib/ai/types';
import { createBwezeAIProvider } from '@/lib/ai/providers/bweze';
import { createOpenAICompatibleProvider } from '@/lib/ai/providers/openai-compatible';

export type { AIProvider, AIChatMessage, UserContentPart, FileParserOptions, StreamCompletionParams } from '@/lib/ai/types';

type ProviderName = 'bweze' | 'openai-compatible';

/**
 * AI_PROVIDER picks where replies come from: `bweze` (default) calls the
 * backend's AI endpoint as the signed-in user; `openai-compatible` calls an
 * OpenAI-compatible API with your own key (AI_API_KEY, AI_BASE_URL).
 */
export function getAIProviderName(): ProviderName {
  const raw = process.env.AI_PROVIDER?.trim().toLowerCase();
  if (!raw || raw === 'bweze') return 'bweze';
  if (raw === 'openai-compatible') return 'openai-compatible';
  throw new Error(`Unknown AI_PROVIDER "${raw}". Supported values: bweze, openai-compatible.`);
}

export async function createAIProvider(bwezeClient?: unknown): Promise<AIProvider> {
  if (getAIProviderName() === 'openai-compatible') {
    return createOpenAICompatibleProvider();
  }
  if (!bwezeClient) {
    throw new Error('A BWEZE client is required for the bweze AI provider.');
  }
  return createBwezeAIProvider(bwezeClient as Parameters<typeof createBwezeAIProvider>[0]);
}
