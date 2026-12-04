# Creator Kit — design spec

A toolkit of proven talking-head techniques, built as cards that share one
palette so they can be mixed in a single educational video. Each card is one
technique; the speaker stays the anchor. Override `tokens.css` per project to
brand it (accent, warn, fonts); keep the color jobs.

Adapted from recipe descriptions in OpenMotion's library skills (Apache-2.0).
The recipes were drafts with no code; every card here is original HyperFrames
code written for this kit.

## When to use which card

| Card | Use it when the speaker… | Avoid |
| --- | --- | --- |
| `caption.words` (clean / pop / marker) | needs readable or more energetic captions | paraphrasing; more than one emphasis color; covering the mouth |
| `caption.bilingual` | publishes to two language audiences (e.g. English + Hindi) | machine-guessed translations; three-line captions |
| `t2.label.highlighter` | states a line worth writing down | more than one highlight per card; notes nobody said |
| `t2.list.steps` | walks through 3–5 real steps | captions over 7 words; more than 5 steps |
| `t2.label.brackets` | points at things on a screen recording | targets the speaker never names |
| `t1.overview.whiteboard` | builds a concept from linked ideas | more than 6 ideas; arrows for links never spoken |
| `t1.quote.redpen` | examines and corrects a claim | uncited sources; invented numbers |
| `t1.thesis.pushin` | opens a section with a short thesis | dense teaching moments (it is fast) |
| `compare.before-after` | shows a visible change | mismatched framing or light between halves |
| `transition.wipe` | turns to a new section | using it between every beat |

## Palette (one job per color)

- `--paper` / `--board` / `--archive`: surfaces for notes, whiteboard, documents.
- `--ink`: text on paper.
- `--accent` blue: ideas, the active step, brackets.
- `--warn` red: the "but", the mistake, the correction. Once per card.
- `--ok` green: after, done.
- `--highlight` / `--pop` yellow: the highlighter stroke and the active caption
  word only.

## Typography

Archivo Black (push-in display), Inter (body, labels), Oswald (pop captions,
wipe titles), Poppins (marker and bilingual captions; covers Devanagari),
Playfair Display (note quotes, step numerals), Caveat (anything written by hand),
Space Mono (documents, bracket labels). Check readability at the real viewing size
(`motion-director/references/typography.md`).

## Motion rules

- Written marks reveal left to right at speaking pace (0.4–0.9 s) and start on the
  spoken word (inside the kit's anchor window).
- Entrances 0.3–0.5 s, power2/power3 out. Overshoot only on the pop caption word
  and the done/tick chips.
- Hold notes long enough to read twice; cut back to the speaker between notes.
- Every card is deterministic and seek-safe: no random, no clock, timelines built
  synchronously and paused.

## What not to do

- Do not stack a caption card and a note card that say the same thing.
- Do not use red for decoration; it means "this is wrong / but".
- Do not put tier2 cards over the face; use `data-side` on the highlighter.
- Do not use the push-in card for more than one section opener per video.
