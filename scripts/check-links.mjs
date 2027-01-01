// Finds links in the built docs that lead nowhere. It reads the pages Next
// prerendered (.next/server/app), so it sees what a reader gets: the prose, the
// cards, the sidebar and the generated API reference. Every address on this
// site has to be a page, a file in public/ or a route, and every #section has
// to exist on its page. `pnpm build` runs it last, so a broken
// link fails the build. It does not visit other sites.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { docsRedirects, movedAnchors } from '../lib/moves.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const SITE = 'https://docs.bweze.com';
const ENTITIES = { '&amp;': '&', '&#x27;': "'", '&quot;': '"', '&lt;': '<', '&gt;': '>' };
const decode = (text) => text.replace(/&(?:amp|#x27|quot|lt|gt);/g, (entity) => ENTITIES[entity]);

/** Prerendered pages: address -> { ids, links }. */
export function readPages(dir) {
  const pages = new Map();
  for (const file of fs.readdirSync(dir, { recursive: true })) {
    if (!file.endsWith('.html') || file.startsWith('_')) continue;
    const html = fs
      .readFileSync(path.join(dir, file), 'utf8')
      .replace(/<script\b[\s\S]*?<\/script>/g, '');
    const slug = file.slice(0, -'.html'.length).split(path.sep).join('/');
    pages.set(slug === 'index' ? '/' : `/${slug}`, {
      ids: new Set([...html.matchAll(/\sid="([^"]*)"/g)].map((m) => decode(m[1]))),
      links: [...html.matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)].map((m) => decode(m[1])),
      // Fumadocs' stand-in for the API's address, see components/api-page.tsx.
      standIn: html.includes('https://example.com/v1/'),
    });
  }
  return pages;
}

/** Every broken link, as "page -> link: why". `isFile` says whether public/ or a route serves an address. */
export function brokenLinks(pages, isFile, redirected = new Set()) {
  const broken = [];
  for (const [page, { links }] of pages) {
    for (const link of new Set(links)) {
      const url = new URL(link, `${SITE}${page}`);
      if (url.origin !== SITE) continue;
      const address = url.pathname.replace(/(.)\/$/, '$1');
      const target = pages.get(address);
      const section = decodeURIComponent(url.hash.slice(1));
      if (redirected.has(address)) broken.push(`${page} -> ${link}: an old address, link the page's new one`);
      else if (!target && !isFile(address)) broken.push(`${page} -> ${link}: no such page`);
      else if (target && section && !target.ids.has(section)) broken.push(`${page} -> ${link}: no such section`);
    }
  }
  return broken;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const pages = readPages(path.join(root, '.next/server/app'));
  if (pages.size === 0) throw new Error('No prerendered pages in .next/server/app: build the docs first.');
  const isRoute = (address) => /^\/(?:changelog|llms(?:-full)?\.txt|errors\/[a-z0-9_]+|og\/docs\/.+)$/.test(address);
  const isMarkdown = (address) =>
    address.endsWith('.md') && pages.has(address === '/index.md' ? '/' : address.slice(0, -'.md'.length));
  const isFile = (address) =>
    isRoute(address) || isMarkdown(address) || fs.existsSync(path.join(root, 'public', address));

  const broken = brokenLinks(pages, isFile, new Set(docsRedirects().map((rule) => rule.source)));
  // Where old sections were sent has to exist too.
  for (const anchors of Object.values(movedAnchors)) {
    for (const target of Object.values(anchors)) {
      const [address, section] = target.split('#');
      if (!pages.get(address)?.ids.has(section)) broken.push(`lib/moves.mjs -> ${target}: no such section`);
    }
  }
  for (const [page, { standIn }] of pages) {
    if (standIn) broken.push(`${page}: a request example calls example.com, not the API`);
  }
  if (broken.length > 0) {
    console.error(`${broken.length} broken links in the docs:\n${broken.map((line) => `  ${line}`).join('\n')}`);
    process.exit(1);
  }
  console.log(`Links: ${pages.size} pages, none broken.`);
}
