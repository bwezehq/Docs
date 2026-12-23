import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getRedirectUrl, unstable_getResponseFromNextConfig } from 'next/experimental/testing/server.js';
import { originRedirects, productHomes } from '../lib/origins.mjs';

const HOST = 'https://docs.bweze.com';

/** Where Next sends a request with these redirects, or null when it serves the page. */
async function visit(address, headers) {
  const response = await unstable_getResponseFromNextConfig({
    url: `${HOST}${address}`,
    headers,
    nextConfig: { redirects: async () => originRedirects() },
  });
  const to = getRedirectUrl(response)?.replace(HOST, '') ?? null;
  return to && { status: response.status, to };
}

test('the front page opens on the product the visitor came from', async () => {
  assert.deepEqual(Object.values(productHomes), ['/deploy', '/sms', '/domains']);
  for (const [origin, home] of Object.entries(productHomes)) {
    // Browsers send the origin alone by default, the whole address under a looser policy.
    for (const referer of [`${origin}/`, `${origin}/pricing/?ref=x`]) {
      assert.deepEqual(await visit('/', { referer }), { status: 307, to: home }, referer);
    }
  }
});

test('everyone else gets the front page', async () => {
  for (const referer of [
    undefined,
    `${HOST}/sms`,
    'https://bweze.com/',
    'https://platform.bweze.com/',
    'https://sms.bweze.com.example.com/',
    'https://example.com/?from=https://sms.bweze.com/',
  ]) {
    assert.equal(await visit('/', referer ? { referer } : {}), null, String(referer));
  }
});

test('a link to a page opens that page', async () => {
  assert.equal(await visit('/account/pricing', { referer: 'https://sms.bweze.com/' }), null);
});

test('reloading the front page stays on it', async () => {
  for (const reload of ['max-age=0', 'no-cache']) {
    assert.equal(await visit('/', { referer: 'https://sms.bweze.com/', 'cache-control': reload }), null, reload);
  }
});
