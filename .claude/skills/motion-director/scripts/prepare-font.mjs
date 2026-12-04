#!/usr/bin/env node
// Download one pinned font family from fonts/catalog.json into a project folder,
// verifying byte size and SHA-256 for the font file and its license.
//
//   node prepare-font.mjs --list [--lang hi] [--role title]
//   node prepare-font.mjs <id> <dest-dir> [--weight 700]
//
// Writes <dest-dir>/<file> and <dest-dir>/<id>-LICENSE.txt, then prints an
// @font-face rule with a path relative to <dest-dir>. Never touches anything else.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const catalog = JSON.parse(readFileSync(join(here, '../fonts/catalog.json'), 'utf8'));
const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};

if (args.includes('--list') || args.length === 0) {
  const lang = flag('lang');
  const role = flag('role');
  for (const f of catalog.fonts) {
    if (lang && !f.languages.includes(lang)) continue;
    if (role && !(f.roles || []).includes(role)) continue;
    const weights = [...new Set(f.files.map((x) => x.weight))].join(', ');
    console.log(`${f.id.padEnd(26)} ${f.family.padEnd(28)} ${f.category.padEnd(11)} [${f.languages.join(',')}] roles=${(f.roles || []).join('/')} weights=${weights}`);
    if (f.bestFor?.length) console.log(`${''.padEnd(27)}best for: ${f.bestFor.join('; ')}`);
  }
  process.exit(0);
}

const [id, destArg] = args.filter((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'));
if (!id || !destArg) {
  console.error('Usage: prepare-font.mjs <id> <dest-dir> [--weight 700]   |   --list [--lang hi] [--role title]');
  process.exit(2);
}
const font = catalog.fonts.find((f) => f.id === id);
if (!font) {
  console.error(`Unknown font id "${id}". Run with --list.`);
  process.exit(2);
}

const wanted = Number(flag('weight') || 400);
const covers = (w) => {
  const [lo, hi] = String(w).split(' ').map(Number);
  return hi ? wanted >= lo && wanted <= hi : wanted === lo;
};
const upright = font.files.filter((f) => f.style === 'normal');
const file = upright.find((f) => covers(f.weight)) || (flag('weight') ? null : upright[0]);
if (!file) {
  console.error(`${font.family} has no upright file covering weight ${wanted}. Available: ${upright.map((f) => f.weight).join(', ')}`);
  process.exit(1);
}

async function fetchVerified(url, sha256, size) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const hash = createHash('sha256').update(buf).digest('hex');
  if (buf.length !== size || hash !== sha256) {
    throw new Error(`Verification failed for ${url} (size ${buf.length}/${size}, sha256 ${hash})`);
  }
  return buf;
}

const dest = resolve(destArg);
mkdirSync(dest, { recursive: true });
const fontPath = join(dest, file.name);
const licensePath = join(dest, `${font.id}-LICENSE.txt`);
try {
  if (existsSync(fontPath) && createHash('sha256').update(readFileSync(fontPath)).digest('hex') === file.sha256) {
    console.error(`Already present and verified: ${fontPath}`);
  } else {
    writeFileSync(fontPath, await fetchVerified(file.url, file.sha256, file.size));
  }
  writeFileSync(licensePath, await fetchVerified(font.license.url, font.license.sha256, font.license.size));
} catch (err) {
  console.error(err.message);
  process.exit(1);
}

const ext = file.name.endsWith('.otf') ? 'opentype' : 'truetype';
console.log(`Saved ${fontPath}\nSaved ${licensePath} (${font.license.spdx})\n`);
console.log(`@font-face {
  font-family: "${file.family}";
  src: url("./${encodeURI(file.name)}") format("${ext}");
  font-weight: ${file.weight};
  font-style: ${file.style};
  font-display: block;
}`);
console.log('\nAdjust the url() to be relative to the stylesheet that uses it.');
