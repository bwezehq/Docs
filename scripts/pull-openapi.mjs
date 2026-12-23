// Renews openapi.json, the copy of the API's description that the endpoint
// pages are made from: `pnpm openapi:pull`. The copy is committed, so a build
// always gives the same pages and a change to the API shows up as a diff.
// `--check` writes nothing and fails when the copy is out of date.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const SOURCE = 'https://api.bweze.com/v1/openapi.json';
const file = fileURLToPath(new URL('../openapi.json', import.meta.url));

const res = await fetch(SOURCE, { signal: AbortSignal.timeout(20_000) });
if (!res.ok) throw new Error(`${SOURCE} answers HTTP ${res.status}`);
const spec = await res.json();
if (!spec.openapi || !Object.keys(spec.paths ?? {}).length) throw new Error(`${SOURCE} is not an OpenAPI description`);

const next = `${JSON.stringify(spec, null, 2)}\n`;
if (fs.readFileSync(file, 'utf8') === next) {
  console.log('openapi.json is up to date.');
} else if (process.argv.includes('--check')) {
  console.error('openapi.json is out of date: run `pnpm openapi:pull` and commit it.');
  process.exit(1);
} else {
  fs.writeFileSync(file, next);
  console.log(`openapi.json: ${Object.keys(spec.paths).length} paths.`);
}
