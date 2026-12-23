'use client';

import { createCodeUsageGeneratorRegistry } from 'fumadocs-openapi/requests/generators';
import { registerDefault } from 'fumadocs-openapi/requests/generators/all';
import { createOpenAPIPage } from 'fumadocs-openapi/ui';
import { apiUrl } from '@/lib/shared';

// The generated API reference. No playground: it would have readers paste a
// secret bw_sk_ token into a public page. Without one, Fumadocs leaves the
// token out of its request examples, so APIPage adds the header itself.
const options = { playground: { enabled: false }, generateTypeScriptDefinitions: false } as const;

function examples(header: Record<string, { value: string }>) {
  const registry = createCodeUsageGeneratorRegistry();
  for (const [id, language] of registerDefault(createCodeUsageGeneratorRegistry()).map()) {
    registry.add(id, {
      ...language,
      generate: (data, context) =>
        language.generate(
          {
            ...data,
            // Until the page has loaded, Fumadocs writes https://example.com
            // for the server: also in the HTML that agents and crawlers read.
            url: data.url.replace(/^https:\/\/example\.com(?=\/)/, apiUrl),
            header: { ...header, ...data.header },
          },
          context,
        ),
    });
  }
  return registry;
}

export const APIPage = createOpenAPIPage({
  ...options,
  codeUsages: examples({ Authorization: { value: 'Bearer bw_sk_...' } }),
});

/** For an endpoint that needs no token. */
export const PublicAPIPage = createOpenAPIPage({ ...options, codeUsages: examples({}) });
