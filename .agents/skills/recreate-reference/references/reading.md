# Read and measure a reference video

The shared method for rebuilding from an actual reference: obtain and read it,
measure specific questions, choose an editable representation, and check
fidelity. Scripts live in `../scripts/` (`S=.agents/skills/recreate-reference/scripts`).

## Obtain the reference

Get a local decodable copy and record its URL and SHA-256
(`shasum -a 256 ref.mp4`). Links and local files then take the same route. If the
video cannot be obtained or decoded, report that blocker instead of working from
a cover, thumbnail, or description.

## Read the whole reference

Read it as a whole before choosing an implementation. Inspect representative
frames and **consecutive** frames around every cut, entrance, exit, and
transition. Explain what persists, enters, changes, holds, and exits; keep an
object's identity across cuts when it is the same object.

At each change, read four things: where an element comes from and how (pop,
scale, fade, type-on, word by word, wipe); how it changes on screen (color, fill,
counting, morphing); how it leaves; and whether its edges are solid, stroked,
gradient, or glowing.

`reference.mjs sheet` (one frame per second) is for navigation only and is never
evidence of motion: it drops 1–3 frame differences, entry directions, blur, and
flashes at cuts. Judging motion needs consecutive native frames of that range
(`reference.mjs frames`). Check `everyNthFrame` in its output; if it is above 1,
shorten the range or raise `--max` until the frames you need are consecutive.

For fast montages, inventory distinct shots and brief events from consecutive
frame chunks before assigning work units. Keep each brief shot's visible peak and
entry/exit frames.

When an interaction changes the scene, identify the actor and the affected
content. Inspect the state before contact, the response, and the settled result.
For a pointer dragging a module, reconstruct the module following the pointer,
neighbors making room, and the final order; animating only the pointer does not
reproduce the interaction.

Keep extracted sound as a local file (`reference.mjs audio`). Listen with a
player when you can; `npx hyperframes beats` can detect beats in the project's
music track. If you cannot listen, record the sound as unreviewed and continue
the visual and timing work.

If decoding or seeking fails, try another method that exposes the frames and
confirm the actual timestamps. Keep any unresolved interval explicitly
unverified; never silently replace missing evidence with an approximation.

## Measure specific questions

Run only what answers a real question. Write outputs under the project's
`work/` folder and read images with the image reader.

| Question | Command | Use |
|---|---|---|
| Canvas, fps, duration | `node $S/reference.mjs probe <ref>` | Root `data-width`, `data-height`, fps, duration. Keep a rational rate such as `30000/1001`. For variable frame rate, choose and record a supported output rate. Use the picture duration, not a longer audio stream |
| Hard cuts | `node $S/reference.mjs cuts <ref> [--threshold 0.3]` | First draft of shot segmentation; verify each against adjacent frames. Gradient, growth, and morph-based videos have few cuts, so segment further by content |
| Frame sequence | `node $S/reference.mjs frames <ref> --range a,b [--roi x,y,w,h] --out <dir>` | Entry direction and style, on-screen change, exit, edge treatment; a labeled contact sheet is written beside the frames |
| Feature travel | `node $S/vision.mjs measure <ref> --start a --end b --roi x,y,w,h --out m.json` | Median displacement of tracked features per decoded frame; choose a region containing one moving thing |
| Motion curve | `node $S/fit-ease.mjs m.json` | Start, duration, distance, overshoot, and the closest GSAP eases. A starting estimate: multi-phase moves need several fits or keyframes |
| Camera over a plane | `node $S/vision.mjs register <ref> --anchor t --times t1,t2 [--roi] [--exclude] --out cam.json` | Homographies from anchor to each time, with inliers and residuals |
| Marks / particles | `node $S/vision.mjs observe <ref> --times t1,t2 --roi x,y,w,h [--sprites-at t] --out <dir>` | Coverage, brightness, core sizes, spatial extent, sprite candidates |
| Appearance at a moment | `node $S/measure_frame.mjs <ref> <ref> --t t --region x,y,w,h` | Brightness, edge detail, accent coverage; region content bounds (text cap height, logo size) |
| Crop an asset | `node $S/reference.mjs extract <ref> --at t --roi x,y,w,h --out logo.png` | Photos, screenshots, logos from their largest, sharpest frame |
| Soundtrack | `node $S/reference.mjs audio <ref> --out ref.m4a` | Listening, beat detection, or reuse when licensed |

Use actual source timestamps, or frame index divided by the exact rational fps
for constant-rate footage. Check adjacent rendered frames around sensitive
boundaries instead of applying one rounding rule everywhere.

Look for texture where the reference has it:

- **Depth layering:** how much blurrier and darker a back layer is than the front
  at the same moment (`frames --roi <back layer>`).
- **Highlights:** near pure white or grey (`measure_frame` region values).
- **Motion blur:** direction and length on fast frames (consecutive `frames`).

Reproduce what is there; do not add effects for polish.

## Choose an editable representation

Group objects that share geometry, state, layout, or motion into one SVG, Canvas,
or HTML group; keep independent contributions separate. There is no requirement
for one clip per object, one sub-composition per cut, one tween per move, or a
fixed number of poses. Keep relative scene time distinct from the root timeline
(sub-compositions with their own timelines, mounted at their start time).

Choose the representation from the appearance and behavior that make each region
recognizable: visible bounds, texture, typical and extreme feature sizes, motion
direction and travel, holds, and event timing. Keep those observations next to
the code they drive (comments or `work/RECREATE.md`).

A stationary frame can contain scrolling content, changing light, or a deforming
surface. Preserve recovered texture with local-coordinate transport, masks, or
deformation (see `rendering.md`). Derive procedural marks from observed shape,
size, spacing, color, and exposure.

Keep what the user will change easy to find: wording, brand, images, named
objects, and their timing. Use meaningful ids and class names, CSS variables for
palette and type, and GSAP labels for key moments.

Use code for controlled text, geometry, and motion. Treat supplied or recovered
photos, artwork, logos, screenshots, and textures as local materials when their
appearance stays unchanged. Choose 2D, perspective layers, or real 3D from the
observed behavior and the needed edits. Canvas and WebGL must derive the picture
from timeline time and settings, with seeded randomness, so the same time always
renders the same frame (see the GSAP proxy pattern in `MOTION_PHILOSOPHY.md`).

For small objects whose shape carries meaning, inspect a close crop first and
match silhouette, concavities, orientation, proportions, and stroke, not just
color and bounding box. A mouse pointer with an inset is not a solid triangle;
use an SVG path or a local asset when a CSS primitive cannot represent it.

Never pass off playback of the whole reference, a full-frame image sequence,
editable content baked into a background, or a per-frame contour transcription
as a rebuild. Time-driven functions, loops, arrays, simulations, and shape
interpolation are fine when content stays reasonably editable.

## Text and fonts

- Preserve type character: geometry, contrast, x-height, terminals. Start with
  the style's faces and the curated catalog
  (`motion-director/scripts/prepare-font.mjs --list`). Use another font only when
  its license permits; keep the license beside it in `assets/fonts/`. Record any
  substitution.
- When replaceable text uses distinctive lettering (pixel, stencil, wide, or a
  hand-built wordmark), make new words settable in that style: the closest face of
  the same kind. Vectorizing only the reference's own word leaves every later edit
  in a plain fallback.
- Keep editable wording as live text. A calligraphic logo or stylized artwork can
  be an image or SVG asset instead.

## Check fidelity and edit dependencies

Compare source and rendered frames at the same timestamps. Fix concrete issues:
omitted content, wrong text, broken assets, incorrect timing. When two consecutive
fixes for the same issue do not visibly reduce the difference, change approach
once; if that also fails, record the issue and move on. A recorded defect is not a
pass.

Verify hard cuts against adjacent source frames, then inspect rendered
boundaries. Restore a missing original hard cut unless the user asked for a
change. When a cut audit is in scope, run `reference.mjs cuts` on both videos and
pair each verified reference cut with a rendered cut within about three frames;
restore or record each unpaired one. Fast montages lose quick cuts most often.

When an image changes, inspect its crop, masks, and coupled effects. When wording
changes, inspect wrapping and reading time. When a scene's duration changes,
update dependent starts and media timing. When a brand or named object appears
several times, check every appearance.
