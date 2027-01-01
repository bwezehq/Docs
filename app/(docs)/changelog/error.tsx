'use client';

import { DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import { links } from '@/lib/shared';

/** The feed did not answer and this server has no copy of it yet. */
export default function ChangelogError() {
  return (
    <DocsPage footer={{ enabled: false }}>
      <DocsTitle>The changelog cannot be shown right now</DocsTitle>
      <DocsDescription>
        Try again in a few minutes, or read it at{' '}
        <a className="underline" href={`${links.site}/changelog`}>
          bweze.com/changelog
        </a>
        .
      </DocsDescription>
    </DocsPage>
  );
}
