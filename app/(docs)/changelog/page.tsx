import type { Metadata } from 'next';
import Link from 'next/link';
import { DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import { ChangelogLabel } from '@/components/changelog-label';
import { feedUrl, getChangelog, rssUrl } from '@/lib/changelog';
import { ofProduct, PRODUCTS } from '@/lib/changelog.mjs';

export const metadata: Metadata = {
  title: 'Changelog',
  description: 'What changed in BWEZE, newest first.',
  alternates: {
    canonical: '/changelog',
    types: { 'application/rss+xml': rssUrl, 'application/feed+json': feedUrl },
  },
};

export default async function Changelog({ searchParams }: PageProps<'/changelog'>) {
  const { product } = await searchParams;
  const chosen = PRODUCTS.find((p) => p.slug === product)?.slug;
  const entries = ofProduct(await getChangelog(), chosen);
  const filters = [{ slug: undefined, name: 'All' }, ...PRODUCTS];

  return (
    <DocsPage footer={{ enabled: false }}>
      <DocsTitle>Changelog</DocsTitle>
      <DocsDescription className="mb-0">
        What changed in BWEZE, newest first. Follow it by{' '}
        <a className="underline" href={rssUrl}>
          RSS
        </a>{' '}
        or{' '}
        <a className="underline" href={feedUrl}>
          JSON feed
        </a>
        .
      </DocsDescription>
      <nav aria-label="Products" className="flex flex-row flex-wrap gap-2 border-b pb-6">
        {filters.map(({ slug, name }) => (
          <Link
            key={name}
            href={slug ? `/changelog?product=${slug}` : '/changelog'}
            aria-current={slug === chosen ? 'page' : undefined}
            className="bw-pill border px-3 py-1 text-sm text-fd-muted-foreground hover:text-fd-foreground aria-[current=page]:bg-fd-primary aria-[current=page]:text-fd-primary-foreground"
          >
            {name}
          </Link>
        ))}
      </nav>
      <ul className="flex flex-col">
        {entries.map((entry) => (
          <li key={entry.slug} className="flex flex-col gap-2 border-b py-6 first:pt-0">
            <ChangelogLabel entry={entry} />
            <h2 className="text-lg font-medium">
              <Link className="hover:underline" href={`/changelog/${entry.slug}`}>
                {entry.title}
              </Link>
            </h2>
            <p className="text-fd-muted-foreground">{entry.summary}</p>
          </li>
        ))}
      </ul>
    </DocsPage>
  );
}
