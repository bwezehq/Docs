import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';

const openapiSpec = JSON.parse(fs.readFileSync(new URL('../openapi.json', import.meta.url), 'utf8'));

// The endpoint pages are generated from the spec; the tables on /api are not.
const overview = fs.readFileSync(new URL('../content/docs/api/index.mdx', import.meta.url), 'utf8');
const kebab = (id) => id.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

test('the tables on /api list every endpoint of the spec, each linked to its page', () => {
  const inSpec = Object.entries(openapiSpec.paths).flatMap(([path, item]) =>
    Object.entries(item).map(
      ([method, op]) => `${method.toUpperCase()} ${path} -> /api/${op.tags[0]}/${kebab(op.operationId)}`,
    ),
  );
  const inTables = [...overview.matchAll(/^\| \[`([A-Z]+ [^`?]+)[^`]*`\]\(([^)]+)\)/gm)].map(
    ([, endpoint, page]) => `${endpoint} -> ${page}`,
  );
  assert.deepEqual(inTables.sort(), inSpec.sort());
});

test('the API reference tab lists every tag of the spec', () => {
  const { pages } = JSON.parse(fs.readFileSync(new URL('../content/docs/api/meta.json', import.meta.url), 'utf8'));
  for (const { name } of openapiSpec.tags) assert.ok(pages.includes(name), `${name} is missing from api/meta.json`);
});
