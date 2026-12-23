#!/usr/bin/env node
// Packs the starter templates in the repo's templates/ folder into
// public/templates/<name>.tar.gz and writes public/templates/index.json
// ({ "<name>": { "sha256", "description" } }), which `bweze create --template`
// and `--auth <provider>` download from https://docs.bweze.com/templates.
//
// The archives are deterministic: entries sorted by path, a fixed mtime,
// uid/gid 0, modes 0644/0755 and a fixed gzip header, so the same templates
// give the same bytes on every run. The checksums in index.json are taken from
// the bytes written next to them, so they always match what the site serves.
//
//   node scripts/pack-templates.mjs [--out <dir>]

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const here = path.dirname(fileURLToPath(import.meta.url));
export const TEMPLATES_DIR = path.resolve(here, '../templates');
export const DEFAULT_OUT_DIR = path.resolve(here, '../public/templates');

/** 2026-01-01T00:00:00Z: every entry's mtime, so a checkout's file times never leak in. */
const FIXED_MTIME = 1767225600;
/** No single file in a template may be larger than this (images included). */
const MAX_FILE_BYTES = 200 * 1024;
/** Never in an archive: build output, installs, local env files, OS litter. */
const SKIP_NAMES = new Set(['node_modules', '.next', 'dist', '.turbo', '.vercel', '.DS_Store', '.env', '.env.local']);
/** A template ships without a lockfile: `bweze create` installs fresh versions. */
const LOCKFILES = new Set(['package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', 'bun.lock', 'bun.lockb', 'npm-shrinkwrap.json']);
/** Added to every base template (not overlays, whose files are copied into an existing project). */
const LEGAL_FILES = ['LICENSE', 'NOTICE'];

/** The templates: base apps (a folder with package.json) and auth-provider overlays (manifest.json). */
export function listTemplates(templatesDir = TEMPLATES_DIR) {
  const templates = [];
  for (const entry of fs.readdirSync(templatesDir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === 'auth-providers') continue;
    const dir = path.join(templatesDir, entry.name);
    const pkgPath = path.join(dir, 'package.json');
    if (!fs.existsSync(pkgPath)) continue;
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    templates.push({ name: entry.name, dir, top: entry.name, description: pkg.description ?? '', legal: true });
  }
  const providersDir = path.join(templatesDir, 'auth-providers');
  if (fs.existsSync(providersDir)) {
    for (const entry of fs.readdirSync(providersDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const dir = path.join(providersDir, entry.name);
      const manifestPath = path.join(dir, 'manifest.json');
      if (!fs.existsSync(manifestPath)) continue;
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      templates.push({
        name: `auth-providers/${entry.name}`,
        dir,
        top: entry.name,
        description: manifest.description ?? '',
        legal: false,
      });
    }
  }
  return templates.sort((a, b) => compare(a.name, b.name));
}

function compare(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Every file under `dir` as { rel, abs, executable }, failing on lockfiles and oversized files. */
function walk(dir, base = dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_NAMES.has(entry.name) || entry.name.startsWith('._')) continue;
    const abs = path.join(dir, entry.name);
    const rel = path.relative(base, abs).split(path.sep).join('/');
    if (entry.isSymbolicLink()) throw new Error(`${abs} is a symlink; templates hold regular files only`);
    if (entry.isDirectory()) {
      walk(abs, base, out);
    } else if (entry.isFile()) {
      if (LOCKFILES.has(entry.name)) throw new Error(`${abs} is a lockfile; templates ship without one`);
      const stat = fs.statSync(abs);
      if (stat.size > MAX_FILE_BYTES) {
        throw new Error(`${abs} is ${Math.round(stat.size / 1024)} KB; template files must be at most 200 KB`);
      }
      out.push({ rel, abs, executable: (stat.mode & 0o111) !== 0 });
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// A small ustar writer.
// ---------------------------------------------------------------------------

function writeString(buf, offset, length, value) {
  const bytes = Buffer.from(value, 'utf8');
  if (bytes.length > length) throw new Error(`"${value}" does not fit in a tar header field`);
  bytes.copy(buf, offset);
}

function writeOctal(buf, offset, length, value) {
  writeString(buf, offset, length, value.toString(8).padStart(length - 1, '0') + '\0');
}

/** name (≤100 bytes) plus prefix (≤155 bytes), split at a slash. */
function splitPath(p) {
  if (Buffer.byteLength(p) <= 100) return { name: p, prefix: '' };
  for (let i = p.lastIndexOf('/'); i > 0; i = p.lastIndexOf('/', i - 1)) {
    const prefix = p.slice(0, i);
    const name = p.slice(i + 1);
    if (Buffer.byteLength(name) <= 100 && Buffer.byteLength(prefix) <= 155) return { name, prefix };
  }
  throw new Error(`the path ${p} is too long for a tar header`);
}

function header(entryPath, { type, size, mode }) {
  const buf = Buffer.alloc(512);
  const { name, prefix } = splitPath(entryPath);
  writeString(buf, 0, 100, name);
  writeOctal(buf, 100, 8, mode);
  writeOctal(buf, 108, 8, 0); // uid
  writeOctal(buf, 116, 8, 0); // gid
  writeOctal(buf, 124, 12, size);
  writeOctal(buf, 136, 12, FIXED_MTIME);
  buf.fill(0x20, 148, 156); // checksum field counts as spaces while summing
  writeString(buf, 156, 1, type);
  writeString(buf, 257, 6, 'ustar\0');
  writeString(buf, 263, 2, '00');
  writeString(buf, 345, 155, prefix);
  let sum = 0;
  for (const byte of buf) sum += byte;
  writeString(buf, 148, 8, sum.toString(8).padStart(6, '0') + '\0 ');
  return buf;
}

/** The uncompressed tar of one template, inside a folder named `top`. */
export function tarTemplate(template, templatesDir = TEMPLATES_DIR) {
  const files = walk(template.dir);
  if (template.legal) {
    for (const legal of LEGAL_FILES) {
      if (files.some((f) => f.rel === legal)) continue;
      files.push({ rel: legal, abs: path.join(templatesDir, legal), executable: false });
    }
  }
  files.sort((a, b) => compare(a.rel, b.rel));

  const dirs = new Set(['']);
  for (const file of files) {
    const parts = file.rel.split('/');
    for (let i = 1; i < parts.length; i++) dirs.add(parts.slice(0, i).join('/'));
  }
  // A folder sorts as "<path>/", so it comes right before what it holds.
  const key = (e) => (e.dir && e.rel ? `${e.rel}/` : e.rel);
  const entries = [
    ...[...dirs].map((d) => ({ rel: d, dir: true })),
    ...files.map((f) => ({ ...f, dir: false })),
  ].sort((a, b) => compare(key(a), key(b)));

  const chunks = [];
  for (const entry of entries) {
    const entryPath = entry.rel ? `${template.top}/${entry.rel}` : template.top;
    if (entry.dir) {
      chunks.push(header(`${entryPath}/`, { type: '5', size: 0, mode: 0o755 }));
      continue;
    }
    const data = fs.readFileSync(entry.abs);
    chunks.push(header(entryPath, { type: '0', size: data.length, mode: entry.executable ? 0o755 : 0o644 }));
    chunks.push(data);
    const pad = (512 - (data.length % 512)) % 512;
    if (pad) chunks.push(Buffer.alloc(pad));
  }
  chunks.push(Buffer.alloc(1024)); // two zero blocks end the archive
  const size = chunks.reduce((n, c) => n + c.length, 0);
  const record = 10240;
  if (size % record) chunks.push(Buffer.alloc(record - (size % record)));
  return Buffer.concat(chunks);
}

/** gzip with a fixed header: mtime 0 and OS byte 3 (Unix) on every platform. */
export function gzipDeterministic(data) {
  const gz = gzipSync(data, { level: 9 });
  gz.writeUInt32LE(0, 4);
  gz[9] = 3;
  return gz;
}

/** Pack every template into `outDir` (emptied first) and write its index.json. */
export function packTemplates({ templatesDir = TEMPLATES_DIR, outDir = DEFAULT_OUT_DIR } = {}) {
  const templates = listTemplates(templatesDir);
  if (templates.length === 0) throw new Error(`no templates found in ${templatesDir}`);
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  const index = {};
  for (const template of templates) {
    const archive = gzipDeterministic(tarTemplate(template, templatesDir));
    const target = path.join(outDir, `${template.name}.tar.gz`);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, archive);
    index[template.name] = {
      sha256: createHash('sha256').update(archive).digest('hex'),
      description: template.description,
      bytes: archive.length,
    };
  }

  const json = {};
  for (const [name, { sha256, description }] of Object.entries(index)) json[name] = { sha256, description };
  fs.writeFileSync(path.join(outDir, 'index.json'), JSON.stringify(json, null, 2) + '\n');
  return index;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const outFlag = process.argv.indexOf('--out');
  const outDir = outFlag !== -1 ? path.resolve(process.argv[outFlag + 1]) : DEFAULT_OUT_DIR;
  const index = packTemplates({ outDir });
  for (const [name, { bytes }] of Object.entries(index)) {
    console.log(`templates: ${name}.tar.gz ${(bytes / 1024).toFixed(1)} KB`);
  }
}
