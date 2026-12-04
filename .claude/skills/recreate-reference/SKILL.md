---
name: recreate-reference
description: Recreate a reference video (a local file or a link) as the user's own editable HyperFrames composition, keeping its shots, timing, motion, and craft while swapping in the user's copy, brand, and assets. Measures the reference with ffmpeg and OpenCV (cuts, consecutive frames, feature travel, closest GSAP ease, camera homographies, particle statistics) instead of guessing. Use for "make one like this", "I want this feel", "copy the motion of this reel", or matching a reference's timing. Use motion-director instead when the reference is only loose inspiration, and motion-showreel for an original brand reel.
---

# Recreate a reference video

Deliver an editable HyperFrames project of the user's version of a reference
video. Read the whole reference, measure what matters, rebuild everything native
code can carry, compare at a few representative moments, fix clear defects, and
render. Learn from observable behavior; never guess the original author's code.

Adapted from OpenMotion's recreate skill (Apache-2.0). See `NOTICE.md`.

## 0. Ground rules

- Work in `video-projects/<slug>/` (`npm run new-video -- <slug>`). Keep the
  reference in `reference/` with its URL and SHA-256 in `reference/SOURCE.md`;
  it is gitignored like all project media. Never copy it into tracked folders.
- Rebuild the *craft* (structure, timing, motion, density, type character), not
  someone else's brand, copy, logos, characters, or footage. Swap in the user's
  material. When the user asks for an identical copy of a third party's branded
  video, rebuild the mechanics with the user's brand and say so.
- Follow the workspace contract: root composition attributes, one paused GSAP
  timeline per composition in `window.__timelines`, non-overlapping tracks,
  muted video plus sibling audio, local assets, deterministic animation.
- A cover image, thumbnail, or unreachable link is not a watched video. If the
  reference cannot be obtained or decoded, report that blocker.

## 1. Read the user's context first

Look in the project and workspace for the user's material: the project brief and
DESIGN.md, the chosen `style-library` style, logos, screenshots, copy, fonts,
colors. That is the content of the new video.

## 2. Obtain and read the reference

For a link, get a local decodable copy with whatever the machine has (yt-dlp if
installed, or ask the user to supply the file). Then follow
`references/reading.md`: probe, find cuts, read consecutive frames around every
cut, entrance, exit, and transition, and extract the soundtrack.

```sh
S=.claude/skills/recreate-reference/scripts
node $S/reference.mjs probe   reference/ref.mp4
node $S/reference.mjs cuts    reference/ref.mp4
node $S/reference.mjs sheet   reference/ref.mp4 --out work/overview.jpg      # navigation only
node $S/reference.mjs frames  reference/ref.mp4 --range 3.2,4.0 --out work/f-3.2
node $S/reference.mjs audio   reference/ref.mp4 --out reference/ref.m4a
```

Keep observations in `work/RECREATE.md`: shots, what persists, enters, changes,
holds, exits, and the measured values.

## 3. Decide what the user wants

Infer from the request, the reference's owner, and the workspace. "Do this for
our feature" or "I want this feel" means the reference's craft carrying the
user's story; an explicit change list means exactly those changes. Parts the
request does not cover keep the original's structure.

Ask at most once, in one batch, and only for what only the user can supply
(brand, claims, numbers, logos, images) or an ambiguity that changes the whole
video. Include any paid generation in that same question, following
`docs/TOOLS-AND-API-KEYS.md`. Otherwise decide, and state assumptions at delivery.

## 4. Measure, then rebuild

Measure the specific questions that drive the build (`references/reading.md`):

```sh
# feature travel in a region, then the closest GSAP ease for that move
node $S/vision.mjs measure reference/ref.mp4 --start 3.2 --end 4.4 --roi 400,200,800,500 --out work/move-1.json
node $S/fit-ease.mjs work/move-1.json
# camera travel over a textured plane
node $S/vision.mjs register reference/ref.mp4 --anchor 10.0 --times 10.2,10.6,11.0 --out work/cam.json
# particle / mark size, density, and decay
node $S/vision.mjs observe reference/ref.mp4 --times 6.0,6.4,6.9 --roi 0,0,1920,1080 --sprites-at 6.2 --out work/marks
```

`vision.mjs` creates a pinned Python venv (NumPy 2.2.6, OpenCV headless
4.12.0.88) in `.cache/vision-venv` on first use. If setup fails, report the
measurement as blocked; never invent values.

Then rebuild everything native code can carry: text, UI, charts, logos, shapes,
captions, camera and layer motion. Choose the editable representation from the
observed behavior (`references/reading.md#choose-an-editable-representation`).
For dense multi-shot work, unfamiliar mechanisms (camera over a surface, content
flowing inside a fixed frame, particles, breakup and re-form, local flashes), or
movement still wrong after one repair, read `references/reconstruction.md`. For
moving texture, scrolling text, or particle breakup, reuse the canvas helpers in
`assets/reconstruction.js` (`references/rendering.md`).

New content keeps the reference's craft, not just its palette: the same visual
density, camera and 3D behavior, type scale and type character (the closest face
of the same kind; see `motion-director/references/typography.md` and its font
catalog), and background layers. Anything clearly visible in the reference must
be equally visible in the remake, and the remake must not be darker or lower
contrast. Fit longer copy with layout and reading-time changes; update every
appearance of a replaced brand; never invent facts.

Parts native code cannot rebuild (portraits, product photography, live action,
narration, music) become media in the same project: the user's assets, the
reference soundtrack where licensing allows, or generation with consent. Keep text,
logos, and UI as native layers above any generated plate.

Sound: if the reference has sound, the remake has sound. By default reuse the
reference soundtrack's role (the user's own track, or the reference audio only
when the user has rights to it) and re-time to the new cut. Re-check sync
whenever picture timing changes.

## 5. One focused comparison, then render

Before the first draft render, compare up to four representative moments: a clear
composition, a defining movement, the hardest transition, the ending. Use
`hyperframes snapshot` (or Studio) at matched times, and for numbers:

```sh
node $S/measure_frame.mjs reference/ref.mp4 renders/draft.mp4 --t 4.0 --ref-t 4.0 --region 600,200,500,330
node $S/vision.mjs measure reference/ref.mp4 renders/draft.mp4 --start 3.2 --end 4.4 --roi 400,200,800,500 --out work/check-1.json
```

Fix clear omissions, wrong copy, broken assets, clipping, misplaced objects, or a
substantially wrong transition in one batch, and re-check only those moments.
Verify hard cuts: run `reference.mjs cuts` on both videos and pair each verified
reference cut with a rendered cut within about three frames. Accept small residual
differences in texture, random trajectories, or micro-timing.

Then run the kit's normal gates: `node scripts/preflight.mjs <project>`,
HyperFrames lint, Studio review, draft render, hero frames, transition boundaries,
audio joins. Save evidence in VERIFY.md. Extended numeric comparison and repeated
repair cycles happen only when the user asks for a detailed review.

## 6. Deliver

Report briefly: what changed, assumptions taken from the workspace, and any gap
the user would notice (with its effect). Distinguish a technically clean render
from visual fidelity, and never claim a faithful result that was not achieved.
Follow-ups edit the same project; never start over. If the user is unhappy
without saying why, ask up to three multiple-choice questions in one batch
(follow the reference's story or tell ours; which feature is the hero; length and
format), with a "you decide" option.
