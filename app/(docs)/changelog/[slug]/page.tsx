import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Markdown } from 'fumadocs-core/content/md';
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import { ChangelogLabel } from '@/components/changelog-label';
import { getChangelog } from '@/lib/changelog';

async function find({ params }: PageProps<'/changelog/[slug]'>) {
  const { slug } = await params;
  return (await getChangelog()).find((entry) => entry.slug === slug) ?? notFound();
}

export default async function Entry(props: PageProps<'/changelog/[slug]'>) {
  const entry = await find(props);
  return (
    <DocsPage footer={{ enabled: false }}>
      <ChangelogLabel entry={entry} />
      <DocsTitle>{entry.title}</DocsTitle>
      <DocsDescription className="mb-0 border-b pb-6">{entry.summary}</DocsDescription>
      <DocsBody>
        <Markdown async>{entry.markdown}</Markdown>
      </DocsBody>
      <p className="border-t pt-6 text-sm text-fd-muted-foreground">
        <Link className="hover:text-fd-foreground" href="/changelog">
          All changes
        </Link>
      </p>
    </DocsPage>
  );
}

export async function generateMetadata(props: PageProps<'/changelog/[slug]'>): Promise<Metadata> {
  const entry = await find(props);
  return { title: entry.title, description: entry.summary, alternates: { canonical: entry.canonical } };
}
