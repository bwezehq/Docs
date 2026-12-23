import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { brokenLinks, readPages } from './check-links.mjs';

function site(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'docs-links-'));
  for (const [name, html] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), html);
  }
  return readPages(dir);
}

test('good links pass: pages, sections, files, other sites', () => {
  const pages = site({
    'index.html': '<a href="/deploy/git#roll-back">x</a><a href="https://bweze.com/nope">x</a><a href="/llms.txt">x</a>',
    'deploy/git.html': '<h2 id="roll-back"></h2><a href="#roll-back">x</a><a class="c" href="/">x</a>',
  });
  assert.deepEqual(brokenLinks(pages, (address) => address === '/llms.txt'), []);
});

test('a missing page, a missing section and an old address are each reported', () => {
  const pages = site({
    'index.html': '<a href="/gone">x</a><a href="/deploy#nope">x</a><a href="/billing">x</a>',
    'deploy.html': '<h2 id="other"></h2>',
  });
  const broken = brokenLinks(pages, () => false, new Set(['/billing']));
  assert.equal(broken.length, 3);
  assert.match(broken[0], /\/gone: no such page/);
  assert.match(broken[1], /\/deploy#nope: no such section/);
  assert.match(broken[2], /\/billing: an old address/);
});
