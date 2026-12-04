#!/usr/bin/env node
// Composite an Instagram Reels safe-zone overlay onto frames of a rendered 1080x1920 video,
// write one contact sheet for review, and flag graphics in the top margin band.
//
// Usage:
//   node scripts/safe-zone-check.mjs <video.mp4> [--at 2,10,30] [--overlay overlay.png] [--out dir]
//                                    [--top-margin 250] [--edge-limit 1.5]
// The overlay comes from --overlay, then the IG_SAFE_OVERLAY environment variable.
// Without an overlay, the measured zones below are drawn as red boxes.
// An amber line marks the top margin on every frame.
//
// Top margin: the overlay's header ends at y 117, but on taller phones the status bar and
// Reels header together hide more than that. A posted reel with headlines at y 140-160
// passed the overlay check and was still cut off. The script measures text-like edges in
// x 50..1030, y 117..top-margin. Above --edge-limit percent, it reports the frame and exits
// with code 2. Calibrated on 1080x1920: headlines 2.8-6.6%, a dot-grid paper 0.02%,
// plain talking-head footage about 0.7%. Busy footage can trip it; confirm on the sheet.
import { execFileSync } from 'node:child_process';
import { mkdirSync, existsSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';

// Zones measured from a standard IG Reels 1080x1920 overlay (px).
export const IG_REELS_ZONES = {
  top: { x: 0, y: 0, w: 1080, h: 117 },          // Reels header
  left: { x: 0, y: 0, w: 50, h: 1920 },          // side crop on taller phones
  right: { x: 1030, y: 0, w: 50, h: 1920 },      // side crop on taller phones
  rail: { x: 887, y: 1093, w: 193, h: 827 },     // like/comment/share rail
  bottom: { x: 0, y: 1575, w: 875, h: 345 },     // description, username, tags
};
// Practical top edge for headlines and graphics (status bar + header on taller phones).
export const TOP_MARGIN = 250;
// Safe area for text and key content: x 50..1030, y 250..1575, and x < 887 when y > 1093.

const args = process.argv.slice(2);
const video = args.find(a => !a.startsWith('--') && !args[args.indexOf(a) - 1]?.startsWith('--'));
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
if (!video || !existsSync(video)) {
  console.error('usage: node scripts/safe-zone-check.mjs <video.mp4> [--at t1,t2] [--overlay png] [--out dir] [--top-margin 250] [--edge-limit 1.5]');
  process.exit(1);
}
const overlay = opt('--overlay') || process.env.IG_SAFE_OVERLAY;
const topMargin = Number(opt('--top-margin') || TOP_MARGIN);
const edgeLimit = Number(opt('--edge-limit') || 1.5);
const dur = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video]).toString());
const times = (opt('--at') || '').split(',').filter(Boolean).map(Number);
if (!times.length) for (let i = 0; i < 12; i++) times.push(+((dur * (i + 0.5)) / 12).toFixed(2));
const out = opt('--out') || join(dirname(video), 'safe-zone', basename(video, '.mp4'));
mkdirSync(out, { recursive: true });

// Percentage of strong-gradient pixels in the band between the header and the top margin.
const band = { x: 50, y: IG_REELS_ZONES.top.h, w: 980, h: Math.max(0, topMargin - IG_REELS_ZONES.top.h) };
function bandEdges(t) {
  if (band.h < 3) return 0;
  const { w: W, h: H } = band;
  const px = execFileSync('ffmpeg', ['-v', 'error', '-ss', String(t), '-i', video, '-frames:v', '1',
    '-vf', `scale=1080:1920,crop=${W}:${H}:${band.x}:${band.y},format=gray`, '-f', 'rawvideo', '-']);
  let edges = 0;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x;
    if (Math.abs(px[i + 1] - px[i - 1]) + Math.abs(px[i + W] - px[i - W]) > 80) edges++;
  }
  return (100 * edges) / (W * H);
}

const marginLine = `drawbox=x=0:y=${topMargin - 2}:w=1080:h=4:color=orange@0.9:t=fill`;
const boxes = Object.values(IG_REELS_ZONES)
  .map(z => `drawbox=x=${z.x}:y=${z.y}:w=${z.w}:h=${z.h}:color=red@0.35:t=fill`).join(',');
const flagged = [];
times.forEach((t, i) => {
  const png = join(out, `f${String(i).padStart(2, '0')}-${t}s.png`);
  const a = ['-loglevel', 'error', '-y', '-ss', String(t), '-i', video];
  if (overlay && existsSync(overlay)) {
    a.push('-i', overlay, '-filter_complex', `[1:v]format=rgba,colorchannelmixer=aa=0.55[o];[0:v][o]overlay=0:0,${marginLine}`);
  } else {
    a.push('-vf', `${boxes},${marginLine}`);
  }
  a.push('-frames:v', '1', png);
  execFileSync('ffmpeg', a);
  const e = bandEdges(t);
  if (e > edgeLimit) flagged.push({ t, e });
});
const cols = Math.min(times.length, 6);
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-pattern_type', 'glob', '-i', join(out, 'f*.png'),
  '-vf', `scale=270:-1,tile=${cols}x${Math.ceil(times.length / cols)}`, join(out, 'sheet.png')]);
console.log(`${overlay && existsSync(overlay) ? 'overlay' : 'measured zones'} on ${times.length} frames -> ${join(out, 'sheet.png')}`);
console.log(`Keep captions, headlines, CTAs, and faces out of the red areas and below the amber line (y ${topMargin}).`);
if (flagged.length) {
  console.log(`TOP MARGIN: text-like content between y ${band.y} and ${topMargin} at ${flagged.length}/${times.length} frames:`);
  for (const { t, e } of flagged) console.log(`  ${t}s  edges ${e.toFixed(2)}% (limit ${edgeLimit}%)`);
  console.log('Move graphics down, or confirm on the sheet that it is only footage.');
  process.exit(2);
}
console.log(`Top margin clear: no text-like content between y ${band.y} and ${topMargin}.`);
