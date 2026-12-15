// Render 9:16 reel covers from <covers-dir>/covers.json + prepared plates.
// Usage: node render.mjs <covers-dir> [n ...]   (no n = all covers)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const { default: puppeteer } = await import(pathToFileURL(path.join(KIT, 'node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js')).href);

if (!process.argv[2]) { console.error('usage: node render.mjs <covers-dir> [n ...]'); process.exit(1); }
const ROOT = path.resolve(process.argv[2]);
function findChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const base = path.join(process.env.HOME, '.cache/hyperframes/chrome/chrome-headless-shell');
  for (const v of fs.existsSync(base) ? fs.readdirSync(base).sort().reverse() : []) {
    for (const d of fs.readdirSync(path.join(base, v))) {
      const p = path.join(base, v, d, 'chrome-headless-shell');
      if (fs.existsSync(p)) return p;
    }
  }
  throw new Error('No headless Chrome found. Run `npx hyperframes doctor` or set CHROME_PATH.');
}
const CHROME = findChrome();
const covers = JSON.parse(fs.readFileSync(path.join(ROOT, 'covers.json'), 'utf8'));
const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'work/plates/meta.json'), 'utf8'));
const only = process.argv.slice(3).map(Number);
const url = (p) => pathToFileURL(path.join(ROOT, p)).href;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const LIME = '#CDF557';
const INK = '#0E0F0C';

function html(c) {
  const m = meta[c.photo];
  const headTop = m.head_top;
  if (!m) throw new Error(`No plate for ${c.photo}: run prep.py first`);
  const logo = c.logo ? `<div class="badge"><img src="${url('assets/logos/' + c.logo)}"></div>` : '';
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Archivo;src:url(${url('assets/fonts/ArchivoBlack-Regular.ttf')})}
@font-face{font-family:Inter;src:url(${url('assets/fonts/Inter.ttf')});font-weight:100 900}
@font-face{font-family:Playfair;src:url(${url('assets/fonts/PlayfairDisplay.ttf')});font-weight:400 900}
@font-face{font-family:PlayfairI;src:url(${url('assets/fonts/PlayfairDisplay-Italic.ttf')});font-weight:400 900}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:#eee}
.layer{position:absolute;inset:0;width:1080px;height:1920px}
.title{position:absolute;left:0;right:0;display:flex;flex-direction:column;align-items:center}
.big{white-space:nowrap;color:${INK};line-height:1;position:relative;display:inline-block}
.sans .big{font-family:Archivo;letter-spacing:-0.035em;text-transform:none;background:${LIME};padding:0.06em 0.16em 0.02em;border-radius:0.06em}
.serif .big{font-family:PlayfairI;font-weight:700;letter-spacing:-0.02em;padding:0 0.12em;background:linear-gradient(transparent 52%, ${LIME} 52%, ${LIME} 92%, transparent 92%)}
.kicker{font-family:Inter;font-weight:600;font-size:50px;letter-spacing:-0.02em;color:${INK};margin-bottom:22px;white-space:nowrap}
.serif .kicker{font-family:Playfair;font-weight:500;font-size:56px}
.spark{position:absolute;font-family:Inter;color:${INK};font-size:58px;line-height:1}
.mark{position:absolute;top:262px;left:0;right:0;display:flex;justify-content:center}
.mark img{height:40px}
.badge{position:absolute;width:118px;height:118px;border-radius:30px;background:#fff;box-shadow:0 14px 40px rgba(0,0,0,.16);display:flex;align-items:center;justify-content:center;transform:rotate(8deg)}
.badge img{max-width:74px;max-height:74px}
</style></head><body>
<img class="layer" src="${url('work/plates/' + c.photo + '_bg.png')}">
<div class="title ${c.style}" id="title"><div class="kicker" id="kicker">${esc(c.kicker)}</div><div class="big" id="big">${esc(c.big)}</div></div>
<img class="layer" src="${url('work/plates/' + c.photo + '_fg.png')}">
<div class="title ${c.style}" id="front"><div class="kicker" style="visibility:visible">${esc(c.kicker)}</div><div class="big" style="visibility:hidden">${esc(c.big)}</div></div>
<div class="spark" id="spark">✦</div>
${logo}
<script>
document.fonts.ready.then(() => {
  const headTop = ${headTop}, headCx = ${m.head_cx};
  const big = document.getElementById('big');
  const style = '${c.style}';
  let size = style === 'sans' ? 250 : 270;
  big.style.fontSize = size + 'px';
  while (big.getBoundingClientRect().width > 980 && size > 60) { size -= 2; big.style.fontSize = size + 'px'; }
  const front = document.querySelector('#front .big'); front.style.fontSize = size + 'px';
  // The big word overlaps the top of the head: about 36% of its height sits behind the head.
  const h = big.getBoundingClientRect().height;
  const kh = document.getElementById('kicker').getBoundingClientRect().height + 22;
  const ov = style === 'sans' ? 0.30 : 0.18;
  const top = headTop + ov * h - h - kh;
  for (const id of ['title', 'front']) document.getElementById(id).style.top = top + 'px';
  // The kicker sits in front of the person; the big word stays behind.
  document.querySelector('#title .kicker').style.visibility = 'hidden';
  const r = big.getBoundingClientRect();
  const sp = document.getElementById('spark');
  sp.style.left = (r.right - 18) + 'px'; sp.style.top = (r.top - 46) + 'px';
  const b = document.querySelector('.badge');
  if (b) { b.style.left = Math.min(900, headCx + 210) + 'px'; b.style.top = (headTop + 90) + 'px'; }
  window.__done = true;
});
</script></body></html>`;
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--allow-file-access-from-files', '--disable-web-security'] });
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
fs.mkdirSync(path.join(ROOT, 'work/html'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'out'), { recursive: true });
for (const c of covers) {
  if (only.length && !only.includes(c.n)) continue;
  if (!c.photo) { console.log("skip", c.n, "(no photo yet)"); continue; }
  const f = path.join(ROOT, 'work/html', `${c.n}.html`);
  fs.writeFileSync(f, html(c));
  await page.goto(pathToFileURL(f).href, { waitUntil: 'load' });
  await page.waitForFunction('window.__done === true');
  const out = path.join(ROOT, 'out', `${String(c.n).padStart(2, '0')}-${slug(c.topic)}.png`);
  await page.screenshot({ path: out, type: 'png' });
  console.log('wrote', path.relative(ROOT, out));
}
await browser.close();
