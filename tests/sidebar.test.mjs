import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const content = fileURLToPath(new URL('../content/docs', import.meta.url));

// Fumadocs shows the first tab whose sidebar holds the page's address. A tab
// that links a page of another tab by its bare address would take that page
// over: /api would open with Deploy's sidebar. A #section keeps them apart.
test('a sidebar link to a page of another tab names a section', () => {
  for (const file of fs.readdirSync(content, { recursive: true }).filter((name) => name.endsWith('meta.json'))) {
    const { pages = [] } = JSON.parse(fs.readFileSync(path.join(content, file), 'utf8'));
    for (const item of pages) {
      const link = item.match(/\]\((\/[^)]*)\)$/)?.[1];
      if (link) assert.match(link, /#./, `${file}: ${item}`);
    }
  }
});
