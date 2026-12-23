// node --test scripts/pack-templates.test.mjs
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { packTemplates, TEMPLATES_DIR } from './pack-templates.mjs';

const SCRIPT = fileURLToPath(new URL('./pack-templates.mjs', import.meta.url));

function filesIn(dir) {
  return fs
    .readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => path.relative(dir, path.join(e.parentPath, e.name)).split(path.sep).join('/'))
    .sort();
}

/** The entry names in an uncompressed ustar archive. */
function tarNames(tar) {
  const names = [];
  for (let offset = 0; offset + 512 <= tar.length; ) {
    const header = tar.subarray(offset, offset + 512);
    if (header.every((b) => b === 0)) break;
    const field = (start, len) => header.subarray(start, start + len).toString('utf8').replace(/\0.*$/s, '');
    const name = field(0, 100);
    const prefix = field(345, 155);
    names.push(prefix ? `${prefix}/${name}` : name);
    const size = parseInt(field(124, 12).trim(), 8) || 0;
    offset += 512 + Math.ceil(size / 512) * 512;
  }
  return names;
}

test('two runs write byte-identical archives and the same index', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bweze-pack-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const a = path.join(tmp, 'a');
  const b = path.join(tmp, 'b');

  // Run 1: the script as the docs build runs it.
  execFileSync(process.execPath, [SCRIPT, '--out', a], { stdio: 'pipe' });

  // Run 2: a copy of the templates in another folder, every file with another
  // mtime. Neither the checkout's path nor its file times may reach the bytes.
  const copy = path.join(tmp, 'templates');
  fs.cpSync(TEMPLATES_DIR, copy, { recursive: true });
  const later = new Date('2030-06-01T12:00:00Z');
  for (const rel of filesIn(copy)) fs.utimesSync(path.join(copy, rel), later, later);
  packTemplates({ templatesDir: copy, outDir: b });

  const files = filesIn(a);
  assert.deepEqual(files, filesIn(b));
  assert.ok(files.includes('index.json'));
  for (const rel of files) {
    assert.ok(fs.readFileSync(path.join(a, rel)).equals(fs.readFileSync(path.join(b, rel))), `${rel} differs between runs`);
  }
});

test('index.json lists every archive with its sha256 and a description', (t) => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'bweze-pack-'));
  t.after(() => fs.rmSync(out, { recursive: true, force: true }));
  packTemplates({ outDir: out });

  const index = JSON.parse(fs.readFileSync(path.join(out, 'index.json'), 'utf8'));
  for (const name of ['react', 'nextjs', 'chatbot', 'crm', 'e-commerce', 'todo', 'auth-providers/better-auth']) {
    assert.ok(index[name], `${name} is in the index`);
    assert.match(index[name].sha256, /^[a-f0-9]{64}$/);
    assert.ok(index[name].description.length > 0, `${name} has a description`);
    const archive = fs.readFileSync(path.join(out, `${name}.tar.gz`));
    assert.equal(index[name].sha256, createHash('sha256').update(archive).digest('hex'));
  }
});

test('archives wrap one folder, carry the license, and hold no lockfiles or installs', (t) => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'bweze-pack-'));
  t.after(() => fs.rmSync(out, { recursive: true, force: true }));
  packTemplates({ outDir: out });

  const react = tarNames(gunzipSync(fs.readFileSync(path.join(out, 'react.tar.gz'))));
  assert.ok(react.every((n) => n === 'react/' || n.startsWith('react/')));
  assert.ok(react.includes('react/package.json'));
  assert.ok(react.includes('react/LICENSE') && react.includes('react/NOTICE'));
  assert.ok(!react.some((n) => /node_modules|package-lock\.json|pnpm-lock\.yaml|\.DS_Store/.test(n)));
  assert.equal(react[0], 'react/');

  // The overlay's files are copied into an existing project: no LICENSE there.
  const overlay = tarNames(gunzipSync(fs.readFileSync(path.join(out, 'auth-providers/better-auth.tar.gz'))));
  assert.ok(overlay.every((n) => n === 'better-auth/' || n.startsWith('better-auth/')));
  assert.ok(overlay.includes('better-auth/manifest.json'));
  assert.ok(!overlay.includes('better-auth/LICENSE'));
});
