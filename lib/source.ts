import { docs } from 'collections/server';
import { loader, multiple } from 'fumadocs-core/source';
import { lucideIconsPlugin } from 'fumadocs-core/source/lucide-icons';
import { openapiPlugin } from 'fumadocs-openapi/server';
import { apiReferenceSource, operationMarkdown } from './openapi';
import { docsContentRoute, docsImageRoute, docsRoute } from './shared';

// See https://fumadocs.dev/docs/headless/source-api for more info. Two sources:
// the pages in content/docs, and the API reference made from the OpenAPI spec.
export const source = loader(
  multiple({
    docs: docs.toFumadocsSource(),
    openapi: await apiReferenceSource(),
  }),
  {
    baseUrl: docsRoute,
    plugins: [lucideIconsPlugin(), openapiPlugin()],
  },
);

export type DocsPage = (typeof source)['$inferPage'];

export function getPageImage(page: DocsPage) {
  const segments = [...page.slugs, 'image.png'];

  return {
    segments,
    url: `${docsImageRoute}/${segments.join('/')}`,
  };
}

export function getPageMarkdownUrl(page: DocsPage) {
  const segments = [...page.slugs, 'content.md'];

  return {
    segments,
    url: `${docsContentRoute}/${segments.join('/')}`,
  };
}

export async function getLLMText(page: DocsPage) {
  const body =
    page.type === 'openapi' ? operationMarkdown(page.data) : npmOnly(await page.data.getText('processed'));

  return `# ${page.data.title} (${page.url})

${body}`;
}

/** An `npm` block becomes tabs of JSX, one per package manager: in markdown, the npm command is enough. */
function npmOnly(markdown: string) {
  return markdown.replace(
    /^( *)<CodeBlockTabs [\s\S]*?<CodeBlockTab value="npm">\n([\s\S]*?)\n *<\/CodeBlockTab>[\s\S]*?<\/CodeBlockTabs>/gm,
    (_, indent: string, block: string) => {
      const lines = block.split('\n').filter((line) => line.trim());
      const extra = Math.min(...lines.map((line) => line.search(/\S/))) - indent.length;
      return lines.map((line) => line.slice(extra)).join('\n');
    },
  );
}
