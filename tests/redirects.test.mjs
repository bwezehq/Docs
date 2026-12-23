import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { getRedirectUrl, unstable_getResponseFromNextConfig } from 'next/experimental/testing/server.js';
import { docsRedirects, movedAnchors, moves } from '../lib/moves.mjs';

// Every address the docs had before they were split by product (2026-12-22),
// from content/docs at 2403f86d. Never remove one: a page may move again, but
// its old address has to keep answering.
const OLD_PAGES = `
  / /quickstart /cli /agents /mcp /templates /deploy /services /jobs /functions
  /datastores /environment /networking /projects /blueprints /backends
  /frameworks/nextjs /frameworks/react /frameworks/vue /frameworks/nuxt
  /frameworks/svelte /migrate-supabase /bweze-auth /preview-databases /queues
  /messaging /messaging-contacts /messaging-bulk /messaging-campaigns /verify
  /conversations /voice-ai /ussd /messaging-webhooks /sender-ids
  /inbound-numbers /migrate-pindo /domains /dns /registrar /workspaces
  /api-tokens /sign-in-with-bweze /billing /pricing /api /errors /glossary
  /self-hosting
`
  .trim()
  .split(/\s+/);

const HOST = 'https://docs.bweze.com';
const content = fileURLToPath(new URL('../content/docs', import.meta.url));

/** The address of every page written by hand: (group) folders add nothing to it. */
const pages = new Set(
  fs
    .readdirSync(content, { recursive: true })
    .filter((file) => file.endsWith('.mdx'))
    .map((file) => {
      const slugs = file
        .slice(0, -'.mdx'.length)
        .split(path.sep)
        .filter((part) => !/^\(.*\)$/.test(part));
      if (slugs.at(-1) === 'index') slugs.pop();
      return `/${slugs.join('/')}`;
    }),
);

/** What Next answers for an address with these redirects: the status and where it points. */
async function visit(address) {
  const response = await unstable_getResponseFromNextConfig({
    url: `${HOST}${address}`,
    nextConfig: { redirects: async () => docsRedirects() },
  });
  return { status: response.status, to: getRedirectUrl(response)?.replace(HOST, '') ?? null };
}

const markdown = (address) => (address === '/' ? '/index.md' : `${address}.md`);

test('every old page is still a page, or answers 301 to one', async () => {
  for (const old of OLD_PAGES) {
    const { status, to } = await visit(old);
    if (pages.has(old)) {
      assert.equal(to, null, `${old} is a page, so nothing may redirect it`);
      continue;
    }
    assert.equal(status, 301, old);
    assert.equal(to, moves[old], old);
    assert.ok(pages.has(to), `${old} points at ${to}, which is not a page`);
  }
});

test('the markdown and /docs forms of every old page answer 301 straight to its home', async () => {
  for (const old of OLD_PAGES) {
    const home = moves[old] ?? old;
    if (moves[old]) assert.deepEqual(await visit(`${old}.md`), { status: 301, to: markdown(home) }, `${old}.md`);
    const prefixed = old === '/' ? '/docs' : `/docs${old}`;
    assert.deepEqual(await visit(prefixed), { status: 301, to: home }, prefixed);
    assert.deepEqual(await visit(`${prefixed}.md`), { status: 301, to: markdown(home) }, `${prefixed}.md`);
  }
});

test('no redirect hides a page, a file or a route', async () => {
  const served = [
    ...pages,
    ...[...pages].map(markdown),
    '/templates/index.json',
    '/templates/react.tar.gz',
    '/schemas/bweze.json',
    '/llms.txt',
    '/llms-full.txt',
    '/errors/insufficient_balance',
    '/api/search',
    '/api/messages/send-message',
  ];
  for (const address of served) assert.equal((await visit(address)).to, null, address);
});

test('a query string survives the redirect', async () => {
  assert.deepEqual(await visit('/billing?from=email'), { status: 301, to: '/account/billing?from=email' });
});

test('sections that moved off a page that stayed point at pages', () => {
  for (const [page, anchors] of Object.entries(movedAnchors)) {
    assert.ok(pages.has(page), page);
    for (const target of Object.values(anchors)) assert.ok(pages.has(target.split('#')[0]), target);
  }
});
