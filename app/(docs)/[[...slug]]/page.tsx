import { needsNoToken } from '@/lib/openapi';
import { getPageImage, getPageMarkdownUrl, source } from '@/lib/source';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from 'fumadocs-ui/layouts/docs/page';
import { notFound } from 'next/navigation';
import { APIPage, PublicAPIPage } from '@/components/api-page';
import { getMDXComponents } from '@/components/mdx';
import { MovedAnchors } from '@/components/moved-anchors';
import type { Metadata } from 'next';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { repoUrl, siteUrl } from '@/lib/shared';

export default async function Page(props: PageProps<'/[[...slug]]'>) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const markdownUrl = getPageMarkdownUrl(page).url;

  // Generated from the OpenAPI spec (lib/openapi.ts); its text carries the description.
  if (page.type === 'openapi') {
    const Reference = needsNoToken(page.data) ? PublicAPIPage : APIPage;
    return (
      <DocsPage toc={page.data.toc} full>
        <DocsTitle>{page.data.title}</DocsTitle>
        <div className="flex flex-row gap-2 items-center border-b pb-6">
          <MarkdownCopyButton markdownUrl={markdownUrl} />
          <ViewOptionsPopover markdownUrl={markdownUrl} />
        </div>
        <DocsBody>
          <Reference {...page.data.getOpenAPIPageProps()} />
        </DocsBody>
      </DocsPage>
    );
  }

  const MDX = page.data.body;

  return (
    <DocsPage toc={page.data.toc} full={page.data.full}>
      <MovedAnchors page={page.url} />
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription className="mb-0">{page.data.description}</DocsDescription>
      <div className="flex flex-row gap-2 items-center border-b pb-6">
        <MarkdownCopyButton markdownUrl={markdownUrl} />
        <ViewOptionsPopover markdownUrl={markdownUrl} />
      </div>
      <DocsBody>
        <MDX
          components={getMDXComponents({
            // this allows you to link to other pages with relative file paths
            a: createRelativeLink(source, page),
          })}
        />
      </DocsBody>
      <p className="flex flex-row flex-wrap gap-x-6 gap-y-2 border-t pt-6 text-sm text-fd-muted-foreground">
        <a className="hover:text-fd-foreground" href={`${repoUrl}/edit/main/content/docs/${page.path}`}>
          Edit this page
        </a>
        <a
          className="hover:text-fd-foreground"
          href={`${repoUrl}/issues/new?template=1-fix-a-page.yml&page=${encodeURIComponent(siteUrl + page.url)}`}
        >
          Report a problem
        </a>
      </p>
    </DocsPage>
  );
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(props: PageProps<'/[[...slug]]'>): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
    openGraph: {
      images: getPageImage(page).url,
    },
  };
}
