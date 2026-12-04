#!/usr/bin/env node
// Read a reference video with ffmpeg/ffprobe. No npm dependencies.
//
//   node reference.mjs probe   <video>
//   node reference.mjs cuts    <video> [--threshold 0.3]
//   node reference.mjs frames  <video> --range a,b --out <dir> [--roi x,y,w,h] [--max 24] [--width 480]
//   node reference.mjs sheet   <video> --out <file.jpg> [--every 1] [--width 320] [--cols 6]
//   node reference.mjs extract <video> --at t --out <file.png> [--roi x,y,w,h]
//   node reference.mjs audio   <video> --out <file.m4a>
//
// probe   canvas, fps (rational), duration, audio presence
// cuts    hard-cut candidates (ffmpeg scene score); verify each with `frames`
// frames  CONSECUTIVE native frames of a short range (thinned only past --max,
//         reported as everyNthFrame), plus a labelled contact sheet
// sheet   an overview strip for navigation only; never evidence of motion
// extract one full-resolution frame or crop (logo, screenshot, photo)
// audio   the soundtrack as AAC for listening, beat detection, or reuse
// ffmpeg/ffprobe come from FFMPEG_PATH / FFPROBE_PATH or PATH.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
const ffprobe = process.env.FFPROBE_PATH || 'ffprobe';
const [command, file, ...rest] = process.argv.slice(2);
const { values: o } = parseArgs({
  args: rest,
  options: {
    threshold: { type: 'string' }, range: { type: 'string' }, out: { type: 'string' },
    roi: { type: 'string' }, max: { type: 'string' }, width: { type: 'string' },
    every: { type: 'string' }, cols: { type: 'string' }, at: { type: 'string' },
  },
});

function sh(cmd, args) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.error) die(`${cmd} not found (${r.error.message}). Set FFMPEG_PATH / FFPROBE_PATH.`);
  if (r.status !== 0) die(`${cmd} failed:\n${(r.stderr || '').split('\n').slice(-6).join('\n')}`);
  return r;
}
function die(msg) { console.error(msg); process.exit(1); }
function roiFilter() {
  if (!o.roi) return [];
  const [x, y, w, h] = o.roi.split(',').map(Number);
  if ([x, y, w, h].some((n) => !Number.isFinite(n))) die('--roi must be x,y,w,h in source pixels');
  return [`crop=${w}:${h}:${x}:${y}`];
}
function probe() {
  const r = sh(ffprobe, ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file]);
  const j = JSON.parse(r.stdout);
  const v = j.streams.find((s) => s.codec_type === 'video');
  if (!v) die('No video stream.');
  const [n, d] = (v.avg_frame_rate || v.r_frame_rate).split('/').map(Number);
  const fps = n / (d || 1);
  const rFps = v.r_frame_rate;
  return {
    file: resolve(file),
    width: v.width, height: v.height,
    rotation: v.side_data_list?.find((s) => s.rotation !== undefined)?.rotation ?? 0,
    fps: Number(fps.toFixed(5)), fpsRational: v.avg_frame_rate, rFrameRate: rFps,
    variableFrameRate: v.avg_frame_rate !== v.r_frame_rate,
    videoDuration: Number(v.duration ?? j.format.duration),
    containerDuration: Number(j.format.duration),
    frames: v.nb_frames ? Number(v.nb_frames) : undefined,
    codec: v.codec_name, pixFmt: v.pix_fmt,
    audio: j.streams.filter((s) => s.codec_type === 'audio').map((a) => ({ codec: a.codec_name, channels: a.channels, sampleRate: Number(a.sample_rate), duration: Number(a.duration ?? j.format.duration) })),
  };
}

if (!command || !file) die('Usage: node reference.mjs probe|cuts|frames|sheet|extract|audio <video> [options]');
if (!existsSync(file)) die(`No such file: ${file}`);

if (command === 'probe') {
  console.log(JSON.stringify(probe(), null, 2));
} else if (command === 'cuts') {
  const t = Number(o.threshold || 0.3);
  const r = sh(ffmpeg, ['-hide_banner', '-i', file, '-an', '-vf', `select='gt(scene,${t})',metadata=print`, '-f', 'null', '-']);
  const cuts = [];
  let time = null;
  for (const line of r.stderr.split('\n')) {
    const m = line.match(/pts_time:([\d.]+)/);
    if (m) time = Number(m[1]);
    const s = line.match(/lavfi\.scene_score=([\d.]+)/);
    if (s && time !== null) { cuts.push({ time: Number(time.toFixed(3)), score: Number(Number(s[1]).toFixed(3)) }); time = null; }
  }
  const p = probe();
  const shots = [0, ...cuts.map((c) => c.time), p.videoDuration].reduce((acc, t2, i, arr) => (i ? [...acc, { start: arr[i - 1], end: t2 }] : acc), []);
  console.log(JSON.stringify({ threshold: t, fps: p.fps, cuts, shots, note: 'Candidates only. Verify each with consecutive frames; gradual morphs and growth produce few cuts.' }, null, 2));
} else if (command === 'frames') {
  if (!o.range || !o.out) die('frames needs --range a,b and --out <dir>');
  const [a, b] = o.range.split(',').map(Number);
  const p = probe();
  const max = Number(o.max || 24);
  const total = Math.max(1, Math.round((b - a) * p.fps));
  const nth = Math.max(1, Math.ceil(total / max));
  const out = resolve(o.out);
  mkdirSync(out, { recursive: true });
  const filters = [...roiFilter(), ...(nth > 1 ? [`select='not(mod(n\\,${nth}))'`] : []), `scale=${o.width || 480}:-2`];
  sh(ffmpeg, ['-hide_banner', '-y', '-ss', String(a), '-i', file, '-t', String(b - a), '-an', '-vf', filters.join(','), '-fps_mode', 'passthrough', join(out, 'f_%04d.png')]);
  const frames = readdirSync(out).filter((f) => /^f_\d+\.png$/.test(f)).sort();
  const cols = Math.min(6, frames.length);
  const rows = Math.ceil(frames.length / cols);
  sh(ffmpeg, ['-hide_banner', '-y', '-i', join(out, 'f_%04d.png'), '-vf', `drawtext=text='%{n}':x=8:y=8:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.6,tile=${cols}x${rows}:padding=4`, '-frames:v', '1', join(out, 'sheet.jpg')]);
  console.log(JSON.stringify({
    range: [a, b], fps: p.fps, decodedFrames: total, everyNthFrame: nth, consecutive: nth === 1,
    files: frames.length, sheet: join(out, 'sheet.jpg'),
    frameTime: `t = ${a} + index * ${nth} / ${p.fps} (index is the sheet label)`,
    note: nth > 1 ? 'Thinned: shorten the range or raise --max before judging motion.' : 'Consecutive native frames.',
  }, null, 2));
} else if (command === 'sheet') {
  if (!o.out) die('sheet needs --out <file.jpg>');
  const p = probe();
  const every = Number(o.every || 1);
  const n = Math.ceil(p.videoDuration / every);
  const cols = Number(o.cols || 6);
  mkdirSync(dirname(resolve(o.out)), { recursive: true });
  sh(ffmpeg, ['-hide_banner', '-y', '-i', file, '-an', '-vf', `fps=1/${every},scale=${o.width || 320}:-2,drawtext=text='%{pts\\:hms}':x=6:y=6:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6,tile=${cols}x${Math.ceil(n / cols)}:padding=4`, '-frames:v', '1', resolve(o.out)]);
  console.log(JSON.stringify({ sheet: resolve(o.out), every, note: 'Navigation only; not evidence of motion.' }));
} else if (command === 'extract') {
  if (!o.at || !o.out) die('extract needs --at <seconds> and --out <file.png>');
  mkdirSync(dirname(resolve(o.out)), { recursive: true });
  const vf = roiFilter();
  sh(ffmpeg, ['-hide_banner', '-y', '-ss', o.at, '-i', file, '-frames:v', '1', ...(vf.length ? ['-vf', vf.join(',')] : []), resolve(o.out)]);
  console.log(JSON.stringify({ extracted: resolve(o.out), at: Number(o.at), roi: o.roi || null }));
} else if (command === 'audio') {
  if (!o.out) die('audio needs --out <file.m4a>');
  mkdirSync(dirname(resolve(o.out)), { recursive: true });
  sh(ffmpeg, ['-hide_banner', '-y', '-i', file, '-vn', '-c:a', 'aac', '-b:a', '192k', resolve(o.out)]);
  console.log(JSON.stringify({ audio: resolve(o.out) }));
} else {
  die(`Unknown command ${command}`);
}
