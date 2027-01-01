// The changelog, from the public feed at bweze.com/changelog/feed.json: what
// shipped, newest first. This file turns it into what the pages show.

/** Products as the feed names them. `platform` is Deploy's id there. */
export const PRODUCTS = [
  { id: 'platform', slug: 'deploy', name: 'Deploy' },
  { id: 'sms', slug: 'sms', name: 'SMS' },
  { id: 'domains', slug: 'domains', name: 'Domains' },
];

/**
 * @typedef {{ url: string, title: string, summary: string, content_text: string, date_published: string,
 *   _bweze: { products: string[], kind: string } }} FeedItem
 */

/**
 * The feed's entries. An entry's slug is the last part of its address.
 * @param {{ items: FeedItem[] }} feed
 */
export function readFeed(feed) {
  return feed.items.map((item) => ({
    slug: new URL(item.url).pathname.split('/').filter(Boolean).at(-1) ?? '',
    // The one address search engines should list, wherever the feed says it is.
    canonical: item.url,
    title: item.title,
    summary: item.summary,
    markdown: item.content_text,
    day: item.date_published.slice(0, 10),
    kind: item._bweze.kind,
    products: PRODUCTS.filter((product) => item._bweze.products.includes(product.id)),
  }));
}

/**
 * The entries about one product, or all of them.
 * @param {ReturnType<typeof readFeed>} entries
 * @param {string | undefined} slug
 */
export const ofProduct = (entries, slug) =>
  slug ? entries.filter((entry) => entry.products.some((product) => product.slug === slug)) : entries;

const label = (entry) => [entry.day, entry.products.map((product) => product.name).join(', '), entry.kind].join(' · ');

export const entryMarkdown = (entry) =>
  `# ${entry.title} (/changelog/${entry.slug})\n\n${label(entry)}\n\n${entry.summary}\n\n${entry.markdown}\n`;

export const listMarkdown = (entries) =>
  `# Changelog (/changelog)\n\nWhat changed in BWEZE, newest first.\n\n${entries
    .map((entry) => `- [${entry.title}](/changelog/${entry.slug}.md): ${entry.summary} (${label(entry)})`)
    .join('\n')}\n`;
