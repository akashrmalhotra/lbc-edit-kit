// Show which photos are still unused and which covers still need a photo.
// Usage: node status.mjs <covers-dir>
import fs from 'node:fs';
import path from 'node:path';
const dir = path.resolve(process.argv[2] || '.');
const covers = JSON.parse(fs.readFileSync(path.join(dir, 'covers.json'), 'utf8'));
const photos = fs.readdirSync(path.join(dir, 'source')).filter((f) => /^a\d+\.png$/.test(f)).map((f) => f.slice(0, -4)).sort();
const used = new Set(covers.map((c) => c.photo).filter(Boolean));
const skip = new Set(JSON.parse(fs.existsSync(path.join(dir, 'unusable.json')) ? fs.readFileSync(path.join(dir, 'unusable.json'), 'utf8') : '[]'));
console.log('covers:', covers.length, '| photos:', photos.length, '| next photo id:', 'a' + String(photos.length + 1).padStart(2, '0'));
console.log('unused photos:', photos.filter((p) => !used.has(p) && !skip.has(p)).join(' ') || '(none: generate more)');
const need = covers.filter((c) => !c.photo);
console.log('covers waiting for a photo:', need.map((c) => `#${c.n} ${c.topic}`).join(', ') || '(none)');
const last = covers.slice(-6).map((c) => `#${c.n}:${c.photo}`).join(' ');
console.log('last six in grid order (check neighbours):', last);
