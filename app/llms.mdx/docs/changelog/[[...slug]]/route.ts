import { notFound } from 'next/navigation';
import { getChangelog } from '@/lib/changelog';
import { entryMarkdown, listMarkdown } from '@/lib/changelog.mjs';

// The changelog as markdown, at the addresses proxy.ts gives every page:
// /changelog/content.md and /changelog/<entry>/content.md.
export async function GET(_req: Request, { params }: RouteContext<'/llms.mdx/docs/changelog/[[...slug]]'>) {
  const [slug, ...rest] = (await params).slug?.slice(0, -1) ?? [];
  const entries = await getChangelog();
  const entry = entries.find((e) => e.slug === slug);
  if (rest.length || (slug && !entry)) notFound();

  return new Response(entry ? entryMarkdown(entry) : listMarkdown(entries), {
    headers: { 'Content-Type': 'text/markdown' },
  });
}
