# Reconstruct a difficult visual system

Read before authoring a passage with: dense multi-shot work split into units; an
unfamiliar mechanism (camera travel over a surface, a changing silhouette,
content flowing inside a fixed boundary, repeated marks or particles, a scene
breaking apart or re-forming, local flashes or distortion); or movement whose
rebuild still differs from the reference after one repair.

## Plan shot and action units

For a dense multi-shot video, organize work into locally reviewable units near
shot or action boundaries. Keep coupled actions together and include neighboring
reference frames so an entrance or exit can cross a unit boundary. A unit can be
several fast cuts or one continuous move. Keep shots with different mechanisms as
distinct units, ideally as separate sub-compositions with their own timelines.

Work locally and sequentially by default (workspace guide). If the user asks for
subagents, give each worker disjoint files and keep one coordinator responsible
for the root timeline, shared assets, and soundtrack. Each unit brief needs:

| Input | What the maker needs |
|---|---|
| Requested result | The user's content, changes, duration, locked decisions |
| Reference interval | Local path, fps, size, start/end frames, neighboring action |
| Available inputs | Supplied assets, reusable code, known discrepancies |
| Ownership | Which objects, text, effects, and files belong to this unit |
| Integration | Coordinate space, global-to-local time mapping, asset paths, typography |
| Return | Editable source, asset mapping, timed observations, known gaps |

## Turn observations into driving data

Describe the unit's defining form and action, then follow recognizable features
through the reference. Keep a compact record: source time, feature, screen
position, size, orientation, pose, visibility. Use relative distances and
occlusion to separate camera movement, part movement, and deformation. Mark
uncertain observations, including ones contaminated by overlapping text.

Cover the features responsible for the motion, including changes inside
otherwise stationary objects. Keep content replacement, scrolling, geometric
displacement, and brightness change distinguishable. Keep observed holds.

Fast or repetitive content can match a neighboring repeat across a sparse frame
gap and underestimate travel. Start from adjacent decoded frames
(`reference.mjs frames`), follow features, and check the accumulated path before
fitting a longer interval. Keep units and elapsed time explicit when deriving
velocity.

Measure travel before assigning velocities (`vision.mjs measure`, then
`fit-ease.mjs`). Convert observations into timed controls the composition reads:
GSAP keyframes, labels, per-part paths, camera transforms, shape states, or
per-line text bounds. Record direction and speed changes, extreme poses, fastest
travel, and settling; add observations where interpolation is uncertain.

| Observed change | Editable encoding | Constraints to encode |
|---|---|---|
| Camera travel over a surface | Match landmarks across views (`vision.mjs register`), fit transforms, interpolate a camera over a spatial material | Motion extremes, perspective, residuals, newly revealed areas |
| Parts moving relative to each other | Shared parent transform plus part-local paths and z-order | Relative distances and overlap at intermediate times |
| Content flowing inside a stable boundary | Transport recovered material in local coordinates (`createTextureLayer`), with clipping and timed state controls | Boundary, texture, internal travel, update cadence, newly exposed material |
| Changing silhouette or surface | Timed shape states (SVG path morphs, clip-paths) with corresponding parts | Intermediate pose, volume, holes, visibility |
| Text assembling or leaving | Per-line or per-glyph reveal, travel, spacing, opacity, blur | First visibility, readable hold, fastest expansion, final disappearance |
| Streaks, flash, scan distortion | Separate time envelopes with direction, extent, affected layers, recovery | Frames immediately before, during, after, in the full layer stack |

Match the temporal behavior inside a fixed boundary: continuous scrolling uses
local motion between observations; discrete refreshes use their observed cadence.
If one sample plus a global transform fits the endpoints but misses an
intermediate pose, add a constraint at that time and revise the representation.

For a form made of repeated marks or particles, separate a clean shape or
brightness field from the mark renderer: derive an occupancy or brightness field
per observed state, mask independent overlays, encode fields in common
coordinates with source times, establish corresponding parts between neighboring
states, and at query time warp and blend the surrounding states to drive mark
placement, size, or opacity. Calibrate field-to-mark transfer in the rendered
picture; a field sampled from already dim marks can lose brightness again.

When a scene breaks apart or re-forms, follow recognizable regions from the
intact scene into the transition: when each region releases, what remains
visible, travel direction, how intact material disappears. Derive fragments from
the participating content and keep initial coordinates consistent with its last
intact state. Use the transition's first visible change, peak spread, and decay
(`vision.mjs observe`) to set the model before building.

For localized flashes, tearing, or distortion, record the affected bounds and
layers through each pulse, fit onset, peak, and recovery from consecutive frames,
and inspect the full composite so an added glow cannot hide a mismatched effect.

For camera movement or surface deformation, prepare enough material to cover the
revealed area. Check overlap for doubled edges and boundaries for gaps or
stretched pixels. Use more layers or real geometry when one plane cannot preserve
the observed relationships. Choose `register` times within one continuous shot,
exclude independently changing overlays, and verify projected landmarks at
intermediate output times.

## Prepare material in its actual use states

Verify material and geometry at a clear representative pose at the final screen
scale; keep edge structure, texture, internal geometry, layering. Before
repairing an occluded object, look for a clear, unobstructed view elsewhere in the
reference. When removing text or overlays, inspect the cleaned shape for bright
details, holes, anti-aliased edges, shadows, and seams. Inspect material after the
covering object leaves, after content changes, and in every reused view.

## Validate and repair (when review is requested)

Compare reference and output at equal scale and corresponding times: observed
states, intermediate times, extreme poses, fastest displacement, entry and exit.
For each defining change, locate the control and compare its actual effect. An
animated parameter can be hidden by an opaque material, a clip, or a later layer;
compare the fully composited region before accepting it.

```sh
node $S/vision.mjs measure reference/ref.mp4 renders/draft.mp4 --start a --end b --roi x,y,w,h --out work/visible-motion.json
```

Choose a region on the moving feature and measure its stationary anchor
separately. A possible-suppression warning (output travel below half the
reference) returns a failing exit code; inspect travel values, features, and the
layer stack before deciding the cause. Timing, direction, and meaning still need
visual review even when the tool succeeds.

Collect independent findings and fix them in one batch; re-inspect affected
moments and neighbors. Keep measured and visually estimated controls labeled.

## Integrate the units

Import shared media once. Preserve each unit's global-to-local time and
coordinate transforms. Coordinate overlaps explicitly so an outgoing title and an
incoming logo can coexist as the reference shows. Inspect joins and repeated
appearances (pose, direction, speed, exposure, text, layer order), play the
integrated sequence at normal speed, and check the single soundtrack.
