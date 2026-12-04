# Action script: a decision record, expanded only where needed

## Navigation

- Ordinary work: read "Minimum record" and "Timing conventions".
- Complex actions or handoffs: pick the matching expansion module.
- Want a copyable format: use the worksheet and delete what does not apply.
- Want to see the right granularity: read the two filled examples at the end;
  more contrasts are in `examples.md`.

## What the template is for

The script reduces ambiguity in execution; it does not replace directing. What
matters is answering the relevant decisions, not filling fixed fields. A simple
shot can be a few sentences; a complex passage can be a timing table, an object
state table, or YAML. Never output all empty tables; never log every frame.

Decide content and method first, then pick fields. Do not invent clicks, cursors,
flying objects, or seamless transitions just because a "trigger" or "handoff"
field exists. Multi-shot, single-shot, locked-off camera, and non-linear
narratives are all compatible.

## Minimum record: answer these for each beat with its own job

| Decision | What to make clear | Acceptable shorthand |
| --- | --- | --- |
| Intent and basis | What the viewer should understand, feel, or notice; the source for any facts | "Feel quiet precision; no performance claim" |
| Visible / audible expression | What actually happens; how the change develops understanding, expectation, or feeling, not just elements entering | "A raking light crosses the shell, reveals the seam, camera still" |
| Timing | Rough length or event anchors; what precedes, overlaps, pauses; what must be read | "Model name only after the seam shows; hold until readable" |
| Context | How it continues from or breaks with neighbors; omit for a single beat | "Shape rhyme, then hard cut; do not fake one space" |
| Verification | What span to watch and what to look for | "At normal speed the material change reads; text not covered by the sweep" |

A key expression can be checked as "the viewer first sees / expects ___ → what
actually happens ___ → so they understand / feel ___". This is a logic check, not
a mandatory three-part timing structure. For product features, note whether the
action is real behavior or a concept. Do not turn it into a fixed
chaos-then-order, click-then-result, or before/after routine.

Add object identity, exact coordinates, and eases only where there is relevant
ambiguity. Record rules shared by the whole video once; shots note exceptions.

For strong-motion key events, write enough to distinguish two different viewing
results: what is visible first, what relationship the subject changes, the
moment the change is clearest, how it settles or exits. When "flips open",
"unfolds in turn", or "camera pulls back" is still ambiguous, add the rotation
axis and exit direction, the split between real occlusion and independent
cropping, or the order of subject action versus camera move. Expand only the
decisions that affect build and feel.

## Whole-video record

When the visual language is chosen or changed, record subject-specific
materials, consequential text roles, faces and weights, and any mixed-language
treatment in the project's existing creative record (DESIGN.md or the beat
sheet). Reuse confirmed brand or style-library decisions; beats record
exceptions only.

Record what applies, as prose or a table:

- Brief: audience, priority of information, length and aspect, brand, sound,
  fact and asset constraints.
- Creative throughline: why this motion approach, and how it relates to the
  material.
- Time structure: purpose of each section, expected ranges or events,
  information density and energy changes. Constant, abrupt, cyclic, or building
  all work; no mandatory climax curve.
- Motion language: action character and why, how main attention is allocated,
  what stays stable. Parameter ranges can be settled after a prototype.
- Assets and risks: real UI, concept diagrams, placeholders, unproven technical
  capability.

Sections need not be equal length. "Hook / problem / feature / result / CTA" is
one possible structure, not the default header.

## Timing conventions

1. State whether a record uses whole-video time or local beat time. Write the
   offset when mixing. Event anchors also work, for example
   `when the speaker says "found it"`. For talking heads, use exact transcript
   phrases on the edited timeline so `scripts/validate-beat-sync.mjs` can check
   them.
2. Plan with ranges, relations, or anchors; bind to real media, timeline, and
   frame rate during implementation. Do not hide undecided choices behind fake
   millisecond precision.
3. Separate action time, reading time, and deliberate stillness. Finishing an
   entrance is not finishing reading. Verify by language, word count, size,
   screen, and viewing conditions; no fixed reading formula.
4. Use `with / after / before / overlap / at` or plain language for key
   relations. Sequence and overlap can both work; when the viewer must see cause
   and effect, do not over-overlap for "smoothness".
5. When several actions happen at once, state how attention is shared. A
   parallel comparison may need two equally important objects; do not force a
   single subject mechanically.
6. When using a music grid, map beats to frames from the original beat index to
   avoid accumulated rounding. Not every action needs to hit a beat; content and
   understanding can come first.

## Expansion modules: use only what you need

### A. Objects, states, and space

For aggregation, disassembly, morphs, product operations, diagrams, or tracking
across shots.

| Object ID | Job / source | Key states | Space or layer | What must be preserved |
| --- | --- | --- | --- | --- |
| custom | subject, comparison, background… | initial / middle / end as needed | local or frame coordinates, occlusion | identity, content, proportions… |

Before layout is settled, use normalized coordinates or relations; add exact
values later. For morphs, state corresponding points, the container/content
split, masks, and parts that must not deform. State what may be exaggerated and
what must stay accurate. Logo deformation follows this project's creative
authorization; never alter real product text or data into a wrong meaning.

### B. Action events

For multiple coordinated actions, repetition rhythm, or precise product demos.
Number of rows follows the action.

| Range / trigger | Object and change | Path or method | Relation to other actions | Eye / sound | Observation point |
| --- | --- | --- | --- | --- | --- |
| custom | from what to what | only if needed | before, overlap, sync… | attract, hold, or move attention | visible success condition |

Add start, acceleration, contact, rebound, settle as needed; not every action is
a full physical performance. Sound supports cause or emotion; not every movement
needs an SFX.

### C. Camera and composition

For push/pull, pans, framing changes, parallax, 3D, or reframing (including
punch-ins on the speaker).

- What the camera and the objects each move, and what the move reveals.
- Start and end framing, focus, eye landing; add path and perspective if needed.
- What stays stable for reading; what leaves frame or is occluded on purpose.
- A locked-off camera needs no invented move; holding composition can make a
  before/after stronger.

### D. Shot handoffs

Reuse the context field; at important joins add only the one or two unresolved
sentences: the last focus of the previous beat, what the next beat must establish
first, whether they continue, contrast, or cut cleanly, and how the viewer keeps
up. Important joins are where the viewing focus changes significantly, object
identity is easily confused, or a problem already appeared. Write repeated
relationships once; expand exceptions. Keep real and conceptual footage
distinguishable; no seamless effect may fake a continuous real operation.

For cuts that affect understanding or rhythm, record the previous shot's last
effective state, the next shot's first followable state, and which sound layer
crosses the cut or why it stops there. Example: the score stays in place, the
background changes first, then the left number updates, while music continues
the phrase. Silent work only needs the picture handoff.

Write the content relationship first, then choose the mechanism. These are
options, not an exhaustive list:

| Mechanism | Record | Do not force |
| --- | --- | --- |
| Same object continues / container expands | identity, edge at the join, content and mask, layers, whether same instance | whole-video seamlessness, always cutting in motion |
| Action match | cut point, visible direction, speed/phase relation, attention landing | same axis and direction for every shot |
| Composition or shape match | which visual relations rhyme, what is replaced | fake physical continuity |
| Hard cut / jump cut | reason for the turn, cut point, focus before/after, whether understanding breaks | carry-over objects, motion, or tweens |
| Fade / dissolve | the time or emotional relation, overlap, readability of text and subject | a blanket ban on fades |
| Sound bridge | audio source, crossing range, picture cut point, information conflict check | a visual transition as well |
| Single continuous shot | how internal state advances, where focus is reset | splitting into shots for the template |

If you choose same-object continuity, record geometry and appearance on both
sides of the join; for an action match, also record speed. Do not apply
continuity numbers to a deliberate jump cut.

If you choose a mask, wipe, or object expansion that covers the previous scene,
check what the uncovered area actually shows: did the old scene end too early, or
did the new scene's base layer cover the old one first? When old content leaves
is decided by the chosen handoff intent, not by a component's default end. Hard
cuts, fade-out/fade-in, and deliberate empty beats are exempt; a hard cut can
land directly on a clear next composition.

### E. Text, data, and sound

- Text: exact copy, semantic stress, split units, final reading state. Text can
  be the main action.
- Data: values and sources, baseline, axes/units, whether a morph misleads. A
  dynamic reveal must never change the meaning of a proportion.
- Sound: real usable track, temp rhythm, or silence. Decide separately whether
  voiceover and captions are needed; avoid duplicate captions over synced
  kinetic type. When captions are on, bind them to real timings and a preset
  style; re-verify timing after the final audio change.
- If the user did not ask, do not add voiceover, captions, music, or SFX to fill
  the form.

When sound carries narrative or is being redesigned, settle section relations,
action feedback, priorities, and space with `sound-narrative.md` first, then fill
the anchors below. An alignment table is not a sound plan.

#### Picture-sound anchors (when sound has a job)

For each anchor record: the real audio event (file and time on the final mix),
the visual event and which phase of it is emphasized (start, contact, settle,
reveal complete), and the intended relation (sync, lead, lag, independent) with a
reason for any deliberate offset. Re-check anchors after any re-cut.

### F. Implementation handoff

Record the engine and project version, aspect ratio and frame rate, asset paths,
findable object names (ids, composition ids), and local-to-global time
conversion. Describe only APIs actually used.

When several actions and audio cues must change duration together, reuse GSAP
timeline labels or shared timing data instead of repeating time constants;
simple events need no extra file.

Complex joins can use local object mapping or a shared container; do not
prescribe architecture first. When the engine cannot do the original plan,
compare the least damaging alternative and state important differences.

## Copyable worksheet

An editing starting point, not a strict schema. Delete what does not apply; prose
is fine.

```yaml
segment: name
intent: what the viewer understands or feels
evidence: source for facts; mark conceptual expression
time: whole-video range / local length / transcript anchor, with the time base
expression: the actual change and the understanding or feeling it creates; not just the entrance
timing: key order, overlaps, pauses, reading time
context: relation to neighbors; omit if none
observe: what to check in real playback

# add only when relevant; do not keep empty fields
objects: identity, key states, space, invariants
events: key action events, not frame by frame
camera: framing changes and why
handoff: states and timing the chosen mechanism needs
text_audio: exact copy, sound events and times, matching visual events and phases; reason for deliberate offsets
implementation: asset and tool constraints, parameters still open
```

## Filled example 1: product behavior, with action and handoff modules

Intent: make the viewer understand the categorization; this is a concept
animation, the real feature is shown in the product UI afterward.
Time: local 0–6 s, a draft to verify.
Objects: `files` keep identity; `groups` are category containers;
`selected_group` persists into the next beat.

| Local time | Visible change | Relation and observation |
| --- | --- | --- |
| 0–0.7 s | The sorting criterion appears; scattered files start grouping | Criterion first, or it looks like random snapping |
| 0.5–2.6 s | Groups of files move to their containers in batches | Paths and start times may differ; neither all at once nor strictly one by one |
| 2.3–3.2 s | Finished groups gather; the last group keeps landing | Priority follows completion; no extra uniform bounce |
| 3.2–4.6 s | Result stable; short copy explains the criterion | Confirm readable in playback; duration adjustable |
| 4.6–6 s | The selected folder expands into the next beat's real UI | Continuous edge; no ghosting of old and new containers |

Handoff: continue `selected_group`'s visual identity. At the join record its real
edge, color, radius, and mask; the inner UI reveal must not cover text still
being read. No whole-video motion direction is needed here.
Review: is the categorization understood? Is there reading time? Any jump at the
join? These actions fit only this task, not as a generic event table.

## Filled example 2: a contemplative brand beat, no object handoff module

Intent: show the precision and quiet of an earbud shell; no unproven audio
claims.
Expression: fixed close-up; a raking light slowly crosses the real shell footage,
revealing the seam; camera and model name stay stable. With only a flat photo,
first verify that a believable lighting change is possible; do not fake 3D.
Timing: the model name appears once the seam is clearly visible, then holds long
enough to read. Sound optional per brief.
Connection: after the material detail, hard cut to the full silhouette; scale
change provides release. No flying objects or container expansion.
Observation: does stillness make the material the center of attention? Is the
light change natural? After the cut, is it recognizably the same product?

This is a complete action script; it does not fail for lacking a timing table,
causal clicks, or matched speed.
