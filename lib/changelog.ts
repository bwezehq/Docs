import { readFeed } from './changelog.mjs';
import { links } from './shared';

export const feedUrl = `${links.site}/changelog/feed.json`;
export const rssUrl = `${links.site}/changelog/rss.xml`;

/**
 * Asked again at most every 5 minutes; while the feed does not answer, readers
 * get the last copy that did. A server with no copy yet throws: the pages show
 * changelog/error.tsx, and the markdown answers 503.
 */
export async function getChangelog() {
  const res = await fetch(feedUrl, { next: { revalidate: 300 }, signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`The changelog feed answered ${res.status}.`);
  return readFeed(await res.json());
}

export type ChangelogEntry = Awaited<ReturnType<typeof getChangelog>>[number];
