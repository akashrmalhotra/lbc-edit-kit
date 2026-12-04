# Notice

Parts of this skill are adapted from OpenMotion
(https://github.com/nexu-io/openmotion), Copyright the OpenMotion authors,
licensed under the Apache License, Version 2.0
(https://www.apache.org/licenses/LICENSE-2.0).

Copied with minimal changes (launcher name in help text only):

- `scripts/register_motion.py`, `scripts/measure_motion.py`,
  `scripts/observe_marks.py`, `scripts/measure_frame.mjs` from
  `skills/openmotion-recreate/scripts/`
- `assets/reconstruction.js` from `skills/openmotion-recreate/assets/`

Adapted (rewritten for the LBC Edit Kit and HyperFrames, OpenMotion cloud tools
removed):

- `SKILL.md` from `skills/openmotion-recreate/SKILL.md`
- `references/reading.md` from `skills/openmotion-production/references/reference-video.md`
- `references/reconstruction.md`, `references/rendering.md` from
  `skills/openmotion-recreate/references/`

New code written for this kit: `scripts/vision.mjs` (pinned venv launcher),
`scripts/reference.mjs` (ffmpeg probe/cuts/frames/extract/audio), and
`scripts/fit-ease.mjs` (GSAP ease fitting).
