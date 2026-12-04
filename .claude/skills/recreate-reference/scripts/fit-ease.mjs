#!/usr/bin/env node
// Fit the closest GSAP ease to a measured move.
//
//   node fit-ease.mjs <motion.json> [--which reference|output] [--axis auto|x|y] [--top 5]
//
// Input: the report written by `vision.mjs measure`. The move is projected onto
// its main travel direction and, for each common GSAP ease, start time and
// duration are solved jointly against every sample (RMS error, normalized to
// the travel distance). Reports duration, distance, overshoot, and the best
// matches as a starting estimate. Multi-phase moves need several fits.
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

const { values: o, positionals } = parseArgs({
  allowPositionals: true,
  options: { which: { type: 'string', default: 'reference' }, axis: { type: 'string', default: 'auto' }, top: { type: 'string', default: '5' } },
});
if (!positionals[0]) { console.error('Usage: node fit-ease.mjs <motion.json> [--which reference|output] [--axis auto|x|y]'); process.exit(2); }
const report = JSON.parse(readFileSync(positionals[0], 'utf8'));
const m = report[o.which];
if (!m || m.status !== 'measured') { console.error(`No measured ${o.which} motion in this report (${m?.reason || 'missing'}).`); process.exit(1); }

const t = m.samples.map((s) => s.time);
const dx = m.samples.map((s) => s.medianDxPx);
const dy = m.samples.map((s) => s.medianDyPx);
const last = dx.length - 1;
let ux = dx[last], uy = dy[last];
if (o.axis === 'x') { ux = 1; uy = 0; } else if (o.axis === 'y') { ux = 0; uy = 1; }
const len = Math.hypot(ux, uy);
if (len < 1e-6) { console.error('No net travel to fit (the region may move and return, or not move).'); process.exit(1); }
ux /= len; uy /= len;
const p = dx.map((x, i) => x * ux + dy[i] * uy);
const final = p[last];
const p0 = p[0];
const D = final - p0;
// Rough bounds where travel is clearly under way, used to bound the search.
const crossing = (f) => t[p.findIndex((v) => (v - p0) / D >= f)];
const tA = crossing(0.05), tB = crossing(0.95);
const peak = final > 0 ? Math.max(...p) : Math.min(...p);
const overshoot = (peak - final) / final;
const pw = (k) => [(x) => x ** k, (x) => 1 - (1 - x) ** k, (x) => (x < 0.5 ? 2 ** (k - 1) * x ** k : 1 - (-2 * x + 2) ** k / 2)];
const back = (s) => [(x) => (s + 1) * x ** 3 - s * x ** 2, (x) => 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2];
const eases = { none: (x) => x };
['power1', 'power2', 'power3', 'power4'].forEach((name, k) => {
  const [i, out, io] = pw(k + 2);
  Object.assign(eases, { [`${name}.in`]: i, [`${name}.out`]: out, [`${name}.inOut`]: io });
});
Object.assign(eases, {
  'sine.in': (x) => 1 - Math.cos((x * Math.PI) / 2), 'sine.out': (x) => Math.sin((x * Math.PI) / 2), 'sine.inOut': (x) => -(Math.cos(Math.PI * x) - 1) / 2,
  'expo.in': (x) => (x === 0 ? 0 : 2 ** (10 * x - 10)), 'expo.out': (x) => (x === 1 ? 1 : 1 - 2 ** (-10 * x)),
  'expo.inOut': (x) => (x === 0 ? 0 : x === 1 ? 1 : x < 0.5 ? 2 ** (20 * x - 10) / 2 : (2 - 2 ** (-20 * x + 10)) / 2),
  'circ.in': (x) => 1 - Math.sqrt(1 - x * x), 'circ.out': (x) => Math.sqrt(1 - (x - 1) ** 2),
});
for (const s of [1.2, 1.7, 2.5]) { const [i, out] = back(s); eases[`back.in(${s})`] = i; eases[`back.out(${s})`] = out; }

// For each ease, solve start time t0 and duration d jointly by grid search over
// every sample (held endpoints), so long ease-out tails are not truncated.
const span = t[last] - t[0];
function fit(f) {
  let best = { rms: Infinity };
  for (let a = 0; a <= 60; a++) {
    const t0 = t[0] + (tA - t[0]) * (a / 60);
    for (let b = 1; b <= 80; b++) {
      const d = (span * b) / 80;
      if (t0 + d < tB) continue;
      let e = 0;
      for (let i = 0; i <= last; i++) {
        const x = Math.min(1, Math.max(0, (t[i] - t0) / d));
        e += (p0 + D * f(x) - p[i]) ** 2;
      }
      const rms = Math.sqrt(e / (last + 1)) / Math.abs(D);
      if (rms < best.rms) best = { rms, t0, d };
    }
  }
  return best;
}
const ranked = Object.entries(eases).map(([name, f]) => {
  const r = fit(f);
  return { ease: name, rms: Number(r.rms.toFixed(4)), start: Number(r.t0.toFixed(3)), duration: Number(r.d.toFixed(3)) };
}).sort((a, b) => a.rms - b.rms);
const top = ranked[0];
const pts = p.filter((_, i) => t[i] >= top.start && t[i] <= top.start + top.duration);
console.log(JSON.stringify({
  which: o.which,
  direction: { x: Number(ux.toFixed(3)), y: Number(uy.toFixed(3)) },
  start: top.start, end: Number((top.start + top.duration).toFixed(3)), duration: top.duration,
  distancePx: Number(Math.abs(final).toFixed(1)),
  overshoot: Number(overshoot.toFixed(3)),
  samplesInMove: pts.length,
  best: ranked.slice(0, Number(o.top)),
  note: 'Starting estimate in source pixels and seconds. Few samples (< 6) make the fit weak; check consecutive frames by eye.',
}, null, 2));
