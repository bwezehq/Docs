import type { AIProvider, StreamCompletionParams } from '@/lib/ai/types';

/**
 * Any OpenAI-compatible chat completions API, called from this app's server
 * with your own key: OpenRouter by default (it understands the
 * `provider/model` ids in lib/constants.ts), or set AI_BASE_URL to another.
 */
export function createOpenAICompatibleProvider(): AIProvider {
  const apiKey = process.env.AI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('AI_PROVIDER=openai-compatible needs AI_API_KEY.');
  }
  const baseUrl = (process.env.AI_BASE_URL?.trim() || 'https://openrouter.ai/api/v1').replace(/\/+$/, '');

  return {
    async streamCompletion(params: StreamCompletionParams) {
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
        body: JSON.stringify({ model: params.model, messages: params.messages, stream: true }),
      });
      if (!res.ok || !res.body) {
        const detail = await res.text().catch(() => '');
        throw new Error(`The AI provider answered ${res.status}${detail ? `: ${detail.slice(0, 300)}` : ''}`);
      }
      const body = res.body;

      return {
        async *[Symbol.asyncIterator]() {
          const reader = body.pipeThrough(new TextDecoderStream()).getReader();
          let buffer = '';
          for (;;) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += value;
            const lines = buffer.split('\n');
            buffer = lines.pop() ?? '';
            for (const line of lines) {
              const data = line.trim().replace(/^data:\s*/, '');
              if (!line.trim().startsWith('data:') || !data || data === '[DONE]') continue;
              try {
                const chunk = JSON.parse(data) as { choices?: Array<{ delta?: { content?: unknown } }> };
                const text = chunk.choices?.[0]?.delta?.content;
                if (typeof text === 'string' && text) yield text;
              } catch {
                // Keep-alive comments and partial lines carry no text.
              }
            }
          }
        },
      };
    },
  };
}
