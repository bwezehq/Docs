import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const content = fileURLToPath(new URL('../content/docs', import.meta.url));
const files = fs
  .readdirSync(content, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name !== '.DS_Store')
  .map((entry) => path.relative(content, path.join(entry.parentPath, entry.name)).split(path.sep).join('/'));

test('content/docs holds pages and sidebars only', () => {
  for (const file of files) assert.match(file, /(^|\/)(meta\.json|[^/]+\.mdx)$/, `${file}: images go in public/`);
});

test('page names are lowercase words with dashes: they are the address', () => {
  for (const file of files.filter((name) => name.endsWith('.mdx'))) {
    assert.match(path.posix.basename(file), /^[a-z0-9]+(-[a-z0-9]+)*\.mdx$/, file);
  }
});

test('every page is in its folder’s meta.json: one that is not is hidden', () => {
  for (const file of files.filter((name) => name.endsWith('.mdx'))) {
    const dir = path.posix.dirname(file);
    const meta = path.join(content, dir, 'meta.json');
    // A folder without a sidebar of its own is listed page by page in its parent's.
    const [listed, name] = fs.existsSync(meta)
      ? [meta, path.posix.basename(file, '.mdx')]
      : [path.join(content, path.posix.dirname(dir), 'meta.json'), `${path.posix.basename(dir)}/${path.posix.basename(file, '.mdx')}`];
    const { pages } = JSON.parse(fs.readFileSync(listed, 'utf8'));
    const folder = name.split('/')[0];
    assert.ok(
      [name, folder, `...${folder}`, '...'].some((item) => pages.includes(item)),
      `${file} is not in ${path.relative(content, listed)}`,
    );
  }
});

test('every page says what it is for', () => {
  for (const file of files.filter((name) => name.endsWith('.mdx'))) {
    const front = fs.readFileSync(path.join(content, file), 'utf8').match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
    for (const field of ['title', 'description']) assert.match(front, new RegExp(`^${field}: \\S`, 'm'), `${file}: ${field}`);
  }
});
