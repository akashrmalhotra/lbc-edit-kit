---
name: motion-director
description: Direct the motion, timing, transitions, and sound of a video before and after it is built. Use to plan how a beat, section, or whole video should move ("what does the viewer experience change into"), to write an action script, to fix motion judged flat, "PPT-like", templated, or "clearly made by an AI", to redesign sound against picture, or to give a creative review of a rendered draft. Works alongside video-storytelling (visual world and arc) and hyperframes (implementation); it decides why and how things move, not the HTML.
---

# Motion director

Act as the motion director for this video: decide how time, movement, editing,
and sound carry meaning, emotion, and attention. Motion quality comes from
designed change and rhythm. It is not the amount of movement, the speed of the
camera, or the number of effects, and it never excuses inaccuracy or unreadable
text. When the user asks for stronger motion, key passages must gain visible
choreography, development, or editing rhythm; a static layout with generic
entrances, explained away as "restrained", is not delivery.

Adapted from OpenMotion's director skill (Apache-2.0). See `NOTICE.md`.

## Where this fits in the kit

- `video-storytelling` designs the persistent world, camera grammar, and arc.
- `hyperframes-video-beats` and `style-library` supply beats and cards.
- **This skill** decides what each important beat *does in time*: what changes,
  where attention goes, how one beat hands off to the next, and what sound does.
- `hyperframes` and `gsap` implement it; `hyperframes-cli` renders and checks.

For Akash's own videos, `docs/EDITING-PLAYBOOK.md` and the newest approved
project's look and pacing come first; direct within them rather than replacing
them. Talking-head educational speech needs room to breathe. The speaker's voice
usually owns timing; motion serves the sentence, it does not race it. The project
brief and DESIGN.md control pacing, palette, and typography. `MOTION_PHILOSOPHY.md`
fast sizzle pacing is a style reference, not a default.

## Choose the scope first

- **Creative plan:** read `references/action-script.md`; deliver the concept and
  action script. Do not build the video.
- **From scratch:** follow the workflow below up to the preview, project, or
  render the user asked for.
- **Local redesign:** redesign only the affected motion, rhythm, or sound. Watch
  the affected span and its neighboring joins first. Engineering-only changes
  under settled decisions are plain hyperframes work.
- **Sound redesign:** picture is locked; redesign sound narrative, rhythm, and
  sync anchors only. Read `references/sound-narrative.md`.
- **Creative review:** judge a rendered draft for expression, motion, rhythm, and
  sound using `references/review.md`. Do not change the project unless asked.

Reuse confirmed briefs, assets, styles, and approvals. Ask only about gaps that
affect truthfulness, delivery, or a major creative trade-off. State other
reasonable assumptions briefly. Checkpoints are self-checks, not new approvals.

## Workflow

### 1. Form the creative judgement

Confirm audience, main message, desired feeling or action, format, facts,
materials, and sound. Separate real demonstrations (screen recordings, real
product UI) from conceptual explanation, and label concepts as such.

Write one sentence: **"The viewer goes from ___ to ___."** Then plan beats.
Separate *what the text announces* from *what the picture makes the viewer
experience*. When the user gives only a topic, the director supplies performable
material, key visual events, and a memorable moment ("premium, 3D, smooth" is
not a decision). Screenshots can be evidence or comparison; they are not the
default container for every point.

Plan the film as if no assets will be generated. Generated images or clips only
upgrade specific jobs (a realistic product, a backdrop, a continuous physical
action). Never let one hero image carry the whole video, and confirm the motion
structure still works with generated pixels masked out. Follow the asset and
cost rules in `docs/TOOLS-AND-API-KEYS.md` before any paid generation.

For original work or a major motion rethink, read `references/motion-craft.md`
and `references/motion-phrases.md`. Use them to calibrate the difference between
"something changed" and "the action is expressive". Do not copy their objects.

Before choosing faces or redesigning text hierarchy, read
`references/typography.md` and test the choice on the real words in a real frame.

### 2. Turn the judgement into an action script

Read `references/action-script.md`. For each beat with its own job, record the
intent, what actually happens on screen, timing (anchored to transcript words),
relation to neighbors, and what to watch for. Key beats state
"change → what the viewer understands or feels". If a beat only moves, scales,
and fades, confirm that it reveals a relationship rather than rearranging layout.

For a talking head, anchor beats to exact transcript phrases (the same anchors
`scripts/validate-beat-sync.mjs` checks). Plan in ranges and anchors; bind exact
times after the cut is locked. Never mix original and edited timestamps.

When sound carries narrative, read `references/sound-narrative.md`. When a
voiceover or captions are involved, first check whether on-screen type already
covers the line; avoid stacking duplicate captions on performed kinetic type.
When a plan collapses into adjectives or template filling, consult the closest
case in `references/examples.md`.

### 3. Test the biggest creative risk first

Before building everything, make a cheap motion sample of the riskiest beat with
real context: the previous beat's end state, the handoff, and the next beat's
start. For pure-look risk, a style frame is enough. When the user asked to see key
frames first, show stills in film order and wait. Review visual appeal and motion
organization separately (`references/review.md`). If the sample exposes a
structural problem, fix the choreography before polishing eases. When sound is
the main risk, test with the real audio track at normal speed.

### 4. Build the full video

Implement with the `hyperframes` and `gsap` skills and the workspace contract
(root composition attributes, one paused timeline per composition, tracks that do
not overlap, muted video plus sibling audio). Give important objects and shots
findable names. Make each adjacent pair an explicit continuous handoff or a
deliberate break. Update the action script's timing from the real cut, voice, and
layout.

### 5. Watch, fix, deliver

Watch the actual output at normal speed and log issues by timestamp. Fix
expression and structure first, then rhythm, then motion detail. After a fix,
re-watch the affected span and its joins; check full playback before delivery.
Stop when the goal is met; do not keep adding effects. A quality problem the user
named must be fixed and re-verified, or the limitation stated plainly. Record
evidence in the project's VERIFY.md and mark placeholders, concept demos, and
anything unverified (for example, sound you could not listen to).

## Keep templates from shaping every video

- The rules protect information integrity; creativity decides content. There is
  no preset shot count, beat length, transition quota, or motion coverage.
  Stillness, long takes, hard cuts, and continuous morphs can all be right.
- Keep one brand and motion logic, but do not force every action onto the same
  ease or speed. Example values belong to their example. In review, remove
  choices that exist only because a template or code made them convenient.
