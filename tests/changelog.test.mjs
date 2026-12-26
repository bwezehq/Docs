import assert from 'node:assert/strict';
import test from 'node:test';
import { entryMarkdown, listMarkdown, ofProduct, readFeed } from '../lib/changelog.mjs';

const item = (slug, products) => ({
  url: `https://bweze.com/changelog/${slug}/`,
  title: `About ${slug}`,
  summary: 'What it does.',
  content_text: 'More **words**.',
  date_published: '2026-11-19T00:00:00Z',
  _bweze: { products, kind: 'New' },
});
const entries = readFeed({ items: [item('auto-reload', ['platform']), item('api-tokens', ['platform', 'sms', 'domains'])] });

test("an entry's slug comes from its address, and Deploy goes by its name", () => {
  assert.equal(entries[0].slug, 'auto-reload');
  assert.deepEqual(entries[0].products.map((p) => p.name), ['Deploy']);
  assert.equal(entries[0].day, '2026-11-19');
});

test('a product shows its own entries and the shared ones', () => {
  assert.deepEqual(ofProduct(entries, 'sms').map((e) => e.slug), ['api-tokens']);
  assert.equal(ofProduct(entries, 'deploy').length, 2);
  assert.equal(ofProduct(entries, undefined).length, 2);
});

test('agents get the list and each entry as markdown', () => {
  assert.match(listMarkdown(entries), /- \[About auto-reload\]\(\/changelog\/auto-reload\.md\): What it does\. \(2026-11-19 · Deploy · New\)/);
  assert.match(entryMarkdown(entries[1]), /^# About api-tokens \(\/changelog\/api-tokens\)\n\n2026-11-19 · Deploy, SMS, Domains · New\n/);
});
