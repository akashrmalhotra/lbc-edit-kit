---
name: edit-video
description: Edit a raw talking-head video through transcription, silence trimming, mistake review, visual storytelling, motion graphics, and verified HyperFrames rendering. Use for a complete edit; route a single requested operation directly to its specialist skill.
---

# Edit a video

Keep each project in `video-projects/<slug>/`, preserving the source recording.
Read the workspace guide and the project's brief or DESIGN.md. If a direction is
missing, propose a style from `style-library/registry.json` based on the footage.

**Akash's own recordings: start from his reference, not from scratch.** Read
`docs/EDITING-PLAYBOOK.md`. If the footage folder holds his own edit, script, or
screen recording (for example `reel1.mp4`, a `.txt` script, an iPad
`ScreenRecording_*.MP4`), study it first: it is the ground truth for format,
script, and colour. Otherwise copy the newest approved project's pipeline in
`video-projects/` (`lbc-10min-delivery`). Ask before changing the format.

- **Script:** remove retakes, false starts, and dead air, but keep every unique
  thought, including bridges ("aur samjhata hoon hua kaise", "so this got saved
  on your GPU") and each step of a progression (1 → 3 → 7 users). Never shorten by
  dropping content. His 13B reel kept ~64 s of a 127 s take.
- **Colour (iPhone HLG):** measure, don't assume. His look equals a gamut-only
  BT.2020→709 conversion with no tone curve, slightly darker:
  `zscale=tin=bt709:min=2020_ncl:pin=2020:t=bt709:m=bt709:p=bt709,format=yuv420p,eq=brightness=-0.02:gamma=0.88`
  (face within ~1 level of his reel). He then chose grade B "Natural" on top of the
  same conversion: `eq=gamma=0.97:contrast=1.04:saturation=0.9,colorbalance=rm=-0.03:bm=0.03`.
  Use B by default; offer a grade-options sheet if he says colour still feels off. A hable tone-map (MAE 20) and the HyperFrames
  `--sdr` path plus the "Bright creator" CSS grade (face 25% too bright, washed
  out) were both rejected. Pre-convert the speaker footage with that recipe, use
  no CSS grade on it, and compare a frame against his reference numerically.

Rejected on 2026-11-29: a generic 16:9 edit ("very bad colors, so many silences,
repeating"), then a tight card-style reel ("script and color still not right").

1. Inspect duration, streams, and source resolution with ffprobe. Copy the source
   into the project's assets or reference an explicitly provided local path.
2. Read `docs/TOOLS-AND-API-KEYS.md` before service setup. Reuse a matching word
   transcript. Otherwise use your chosen provider; Akash defaults to
   `node scripts/transcribe-elevenlabs.mjs <source>`. OpenAI Whisper and local
   Whisper are supported workflow alternatives after transcript normalization.
   Check available credentials or local dependencies. Explain uploads and costs
   before any service call whose authorization is still missing.
3. Read `../cut-silences/SKILL.md`. Produce an EDL and a retimed transcript, and
   render the silence pass when editing is authorized. For reels in the house
   style, cut by **speech islands** instead: `silencedetect=-40dB:d=0.5`,
   transcribe each island, write a line table, keep only the **last clean take
   of every line**, drop filler and lines said twice (keep unique bridges and
   progression steps), and tighten dead air inside keeps. Card reels run about
   0.2 s (beats 0.2–0.4 s); whiteboard explainers where he writes while talking
   keep natural pauses up to ~0.6 s. Bounds sit in measured silence; build
   the cut in one frame-select pass. Re-transcribe the cut and measure the
   remaining pauses before any visuals.
4. Read `../cut-mistakes/SKILL.md`. Inspect candidates in context and preserve
   intentional emphasis. Record the reviewed cuts. If no mistakes need cutting,
   carry forward the silence output. Match every transcript to its actual video.
5. Read `../video-storytelling/SKILL.md` for the visual arc and
   `../hyperframes-video-beats/SKILL.md` for overlays. Write a beat sheet with
   transcript anchors, one visual idea per beat, and deliberate callbacks. Use
   `../motion-director/SKILL.md` to turn key beats into an action script (what
   changes, where attention goes, handoffs, sound) and to sample the riskiest
   beat before building. If the user supplied a reference video to match, use
   `../recreate-reference/SKILL.md` to measure its cuts, motion, and eases.
6. Read `MOTION_PHILOSOPHY.md`, `../hyperframes/SKILL.md`, and relevant GSAP
   references before authoring. Use `../style-library/SKILL.md` to select or
   adapt a card. Localize every asset used by the composition.
7. Run preflight and HyperFrames lint from the project, plus the transcript-sync
   validator for anchored sub-compositions. Review Studio before the draft.
8. Render a draft, inspect encoded frames and transitions, and listen across cut
   boundaries. Give it a creative review with
   `../motion-director/references/review.md` (expression, motion organization,
   "PPT feel", picture and sound), separate from the technical checks. Check face framing, text legibility, black frames, and A/V sync.
   Resolve failures before the final render. Follow any review approvals already
   provided; do not repeat approval requests for the same authorized action.

Deliver the final MP4 path, edit decisions, retimed transcript, composition,
and `VERIFY.md` describing what was checked and any remaining limitations.
For a reel, then ask Akash whether to make its cover now with the `reel-cover`
skill, and suggest the kicker, big word and photo.
An automated detector proposes edits; editorial judgment remains necessary.
