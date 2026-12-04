# Reusable texture and particle rendering

Use `../assets/reconstruction.js` when the reference contains moving detailed
material, scrolling text, luminous marks, or textured breakup. Choose other
native representations for other mechanisms. Source images, masks, bounds,
timing, and movement come from the current reference; the helper only renders.

## Add it to the project

Copy `assets/reconstruction.js` unchanged into the project's `assets/` folder and
load it with a normal script tag before the composition script (resolve the
relative path from that composition file):

```html
<script src="../assets/reconstruction.js"></script>
```

It exposes `window.OpenMotionReconstruction` with `createTextureLayer` and
`createParticleField`. Every `draw(context, time)` derives its result from the
time passed in, so seeking forward, backward, or jumping renders the same frame.
Create layers once after images load, then draw from the GSAP proxy pattern so
HyperFrames' seek drives the canvas:

```js
const ctx = document.querySelector('#scene-canvas').getContext('2d');
const proxy = { time: 0 };
tl.to(proxy, {
  time: DURATION, duration: DURATION, ease: 'none',
  onUpdate: () => {
    ctx.clearRect(0, 0, 1920, 1080);
    panel.draw(ctx, proxy.time);
  },
}, 0);
```

Load images from local project paths and wait for them before creating layers
(decode with `img.decode()` during setup, still building the paused timeline
synchronously). Keep editable values (start times, travel, colors) as named
constants or CSS variables at the top of the composition.

## Move complete texture

Recover the full moving content region as an image or continuous atlas with
complete glyphs, line spacing, lighting, and texture. Preserve its physical scale
when choosing `box` and `scale`. Select a content-only source region whose
movement is independent of its surrounding frame; masks restore stationary
boundaries.

```js
const panel = OpenMotionReconstruction.createTextureLayer({
  image: panelAtlas,                       // loaded HTMLImageElement
  box: [panelX, panelY, panelWidth, panelHeight],
  scale: displayPixelsPerImagePixel,
  offset: [atlasOriginX, atlasOriginY],
  motion: [[sourceStart, 0, 0], [sourceEnd, travelX, travelY]],
  mask: boundaryMask,                      // optional image
  edgeFade: [leftFade, topFade, rightFade, bottomFade],
  composite: 'screen',                     // optional
  resolution: canvasPixelsPerSceneUnit,
});
panel.draw(ctx, time, visibility);
```

- `box` is `[x, y, width, height]` in composition coordinates. `offset` places the
  image's top-left inside the box and preserves crop/padding offsets. `scale`
  converts image pixels to composition units.
- `motion` is `[seconds, dx, dy]` keys, linearly interpolated with held endpoints.
  For measured constant speed use `velocity: [dxPerSecond, dyPerSecond]` and
  `timeOrigin` instead. Positive displacement moves material right/down. Take
  travel and timing from `vision.mjs measure`.
- `wrapX` / `wrapY` tile a genuinely repeating material; a repeated atlas needs a
  continuous seam along its travel direction. A finite text atlas can reveal new
  lines by moving inside its clipped box.
- Keep stationary edges, junctions, and foreground occluders in their own layers.
  `edgeFade` gives measured soft entrance/exit widths; `composite: 'screen'`
  suits a luminous texture over a darker stationary structure.
- A content *replacement* (not scrolling) uses observed whole-region states or
  editable text and its timing, not transport.

## Particle breakup and re-form

Recover a representative particle sprite with its core, glow, edge texture, and
streak. Measure unknown mark sizes, brightness, and timing first:

```sh
node $S/vision.mjs observe reference/ref.mp4 \
  --times <release,spread,decay-seconds> --roi <x,y,width,height> \
  --exclude <overlay-x,y,width,height> --sprites-at <clear-particle-seconds> \
  --out work/marks
```

`observations.json` records decoded times, foreground coverage, luminance sum,
core-size percentiles, connected-structure area, and spatial extent, in source
pixels. Set `--threshold`, `--min-area`, and `--max-area-fraction` for the visible
feature; `--matte white` observes dark marks on a light background. Pick a clean
sprite from `sprite-candidates.jpg`: `box` is its thresholded core and `cropBox`
includes glow. Convert a desired core width with
`spriteWidth = coreWidth * cropBox[2] / box[2]`, then scale to composition units.
Use times across release, peak spread, and decay to set release and lifetime, and
follow the observed decline in coverage to avoid an invented late bloom.

```js
const breakup = OpenMotionReconstruction.createParticleField({
  image: subject, sprite: particle,
  box: [subjectX, subjectY, subjectWidth, subjectHeight],
  pitch: sampleSpacing, density: observedCoverage,
  size: [smallestSpriteWidth, largestSpriteWidth],
  release: [0, releaseSpread], lifetime: [shortestLife, longestLife],
  speed: [slowestTravel, fastestTravel], acceleration: observedAcceleration,
  origin: [localOriginX, localOriginY],
  trail: observedExposureSeconds, samples: 3,
  spriteMatte: 'black', seed: 17,
});
breakup.draw(ctx, time - BREAKUP_START, visibility);
```

- Distances, sizes, and speeds are composition units. `pitch` controls source
  sampling, `density` the fraction of samples emitted, `size` the whole sprite
  width including glow; choose each independently from the reference.
- `origin` is relative to the subject box; `speed` and `acceleration` move marks
  radially from it. Use another model for directional or deforming motion.
- `spriteMatte` (`black` / `white` / `alpha`) converts the sprite background to
  transparency. `threshold` defaults to 0.04 of max RGB; use 0 for alpha-isolated
  dark subjects. `composite` defaults to `lighter`; use `source-over` for ink or
  opaque fragments. `fadeIn`, `fadeOut`, `softness` are seconds; `sizeGrowth` is
  proportional width growth per second; `trail` and `samples` integrate the sprite
  along its path (motion exposure).
- `preserveEnergy` (default true) caps sprite luminance to the source cell's
  coverage so light is not invented; set false only for observed additive glow.
- `dissolve: true` (default) also renders the intact material and its release
  mask; use `dissolve: false` when another layer owns the intact material.
  Combine several fields for distinct subjects or release regions.

## Derive parameters together

Use the observations already gathered for the passage to choose the content
region, coordinate scale, motion keys, particle appearance, and release timing
together. Preserve thin strokes and bright highlights in source materials. Then
build, and follow the focused comparison in `SKILL.md` step 5.
