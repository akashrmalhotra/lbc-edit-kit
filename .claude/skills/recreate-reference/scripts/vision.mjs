#!/usr/bin/env node
// Run the OpenCV measurement helpers in a private, pinned Python environment.
//
//   node vision.mjs setup                      create/verify the environment
//   node vision.mjs measure  <args...>         measure_motion.py   (feature travel)
//   node vision.mjs register <args...>         register_motion.py  (planar camera homographies)
//   node vision.mjs observe  <args...>         observe_marks.py    (particle / mark statistics)
//
// The environment lives in <repo>/.cache/vision-venv (gitignored). Override with
// LBC_VISION_VENV. It needs python3 >= 3.10 on PATH (or LBC_PYTHON) and network
// access the first time, to install the pinned wheels below from PyPI.
import { spawnSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const PINS = ['numpy==2.2.6', 'opencv-python-headless==4.12.0.88'];
const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '../../../..');
const venv = process.env.LBC_VISION_VENV || join(repo, '.cache/vision-venv');
const isWin = process.platform === 'win32';
const py = join(venv, isWin ? 'Scripts/python.exe' : 'bin/python');
const scripts = { measure: 'measure_motion.py', register: 'register_motion.py', observe: 'observe_marks.py' };

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { stdio: 'inherit', ...opts });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')} exited with ${r.status}`);
}

function ready() {
  if (!existsSync(py)) return false;
  const r = spawnSync(py, ['-I', '-c', 'import numpy, cv2; print(numpy.__version__, cv2.__version__)'], { encoding: 'utf8' });
  return r.status === 0 && r.stdout.includes('2.2.6') && r.stdout.includes('4.12.0');
}

function setup() {
  if (ready()) return;
  const base = process.env.LBC_PYTHON || (isWin ? 'python' : 'python3');
  console.error(`Preparing vision environment in ${venv} (${PINS.join(', ')})...`);
  mkdirSync(dirname(venv), { recursive: true });
  if (!existsSync(py)) run(base, ['-m', 'venv', venv]);
  run(py, ['-m', 'pip', 'install', '--disable-pip-version-check', '--quiet', ...PINS]);
  if (!ready()) throw new Error('Vision environment did not verify after install.');
}

const [command, ...args] = process.argv.slice(2);
if (!command || !['setup', ...Object.keys(scripts)].includes(command)) {
  console.error('Usage: node vision.mjs setup | measure | register | observe [arguments]');
  process.exit(2);
}
try {
  setup();
  if (command === 'setup') {
    console.log(JSON.stringify({ python: py, pins: PINS }));
  } else {
    // -I isolates from user site-packages; add only this scripts folder so the
    // helpers can import each other.
    const launcher = 'import runpy,sys;sys.path.insert(0,sys.argv[1]);s=sys.argv[2];sys.argv=sys.argv[2:];runpy.run_path(s,run_name="__main__")';
    const child = spawn(py, ['-I', '-c', launcher, here, join(here, scripts[command]), ...args], { stdio: 'inherit' });
    for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => child.kill(sig));
    child.once('exit', (code, signal) => { process.exitCode = code ?? (signal ? 130 : 1); });
  }
} catch (err) {
  console.error(`VISION_SETUP_ERROR: ${err.message}\nNeeds python3 (3.10+) with venv/pip and network access for the first install. Report this as a blocked measurement; do not invent values.`);
  process.exitCode = 1;
}
