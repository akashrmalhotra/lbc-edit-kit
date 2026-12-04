# Typography for motion

Read when selecting or replacing fonts, changing text hierarchy, or reviewing a
typography complaint. Preserve established brand, style-library, template, and
reference decisions; on a local edit apply only to affected text. A render with
unchanged typography does not trigger a new font choice.

## Choose from the content

Identify the text's actual job and desired effect: what the audience must read,
feel, or recognize. A title may command, narrate, carry a voice, or act as a
visual performer; captions, supporting explanation, and data have different
reading duties. Give each role a purpose in this video. One family can serve
several jobs; another family earns its place through a visible relationship.

Resolve identity before browsing fonts. Decide what supplied brand material
governs: the whole video, one segment, or just inspiration. A style-library style
already defines its faces in `tokens.css`; keep them unless the user reopens the
choice.

- **Original marks and packaging:** keep supplied lettering or logos as assets.
  Choosing a font for surrounding copy does not authorize rebuilding a wordmark.
- **Brand reading text:** use the prescribed family. If substitution is
  necessary, compare construction (rounded/angular, width, stroke contrast,
  weight), language coverage, and the actual words, and record the compromise.
- **Open creative roles:** choose type character from the subject, voice, and
  viewing conditions.

Test with real copy: the actual languages, numerals, punctuation, weights, and
italics. A Latin face does not determine how Devanagari or other scripts look.
For mixed Hindi/English text, choose the Devanagari face deliberately and compare
weight, scale, and baseline in the real frame.

When brand, style, and references leave the choice open, use the curated catalog
in `../fonts/catalog.json` (40 pinned Google Fonts families with roles, moods,
best-for, limitations, pairings, readability risks, and verified hashes, covering
Latin, Devanagari, CJK, Arabic, and Korean). List candidates with:

```sh
node .agents/skills/motion-director/scripts/prepare-font.mjs --list --lang hi --role title
```

Install only the chosen face into the project (verifies size and SHA-256 and saves
the license beside it):

```sh
node .agents/skills/motion-director/scripts/prepare-font.mjs fraunces video-projects/<slug>/assets/fonts --weight 900
```

Mood and pairing tags are editorial starting points, not proof of better design.
For a consequential open choice, compare a small shortlist with meaningfully
different construction, including the current face when revising:

1. **Set the question.** Use the role's actual phrase and state the visible
   distinction to resolve, for example narrow urgency versus a broad command.
2. **Look at the words.** Put the same copy side by side at equal size, weight,
   width, and spacing, scaled to the intended display (a quick HTML still is
   enough). Inspect silhouette, counters, terminals, contrast, density, rhythm.
3. **Choose and compose.** Record the difference that matters, pick, then tune
   weight, tracking, breaks, and hierarchy in the real frame.

Stop when the choice has visible support. An established, satisfactory face needs
no browsing exercise.

## Compose with the real words

Build hierarchy through size, weight, spacing, and placement together. Tune
tracking and line height to the face, script, and scale. Choose line breaks by
meaning. Give text a stable readable state when it must be read; moving type is
judged by whether the required message can still be followed.

Labels, numbering, capitals, and mono text can carry information, atmosphere, or
rhythm. Keep them when their contribution is visible. If they repeat the heading,
compete with the subject, or just fill a template slot, simplify them.

Check readability at the intended viewing size. For a phone-led video (Reels,
Shorts) with no other spec, review the whole composition displayed 360 CSS px
wide at its aspect ratio. Displayed size ≈ authored size × displayed width /
source width. At that width, roughly 24–40 px for a main title and 14–18 px for
essential supporting copy are starting ranges, not pass/fail thresholds. Script,
stroke contrast, background, and motion decide the result.

Review the required message, not just the largest title: the core claim, the
longest label or caption, and any final CTA or URL. Read each one in its stable
window at normal speed and capture the phone-size frame to inspect glyphs. If a
required line is weak, improve contrast or weight, enlarge, reflow, simplify
surrounding decoration, then adjust time or split the message while keeping
locked wording.

## Use the face that was chosen

Keep fonts local in the project (`assets/fonts/`), referenced by relative
`@font-face` paths, with the license file beside them. HyperFrames renders
deterministically only from local assets. Confirm real glyph coverage, the
weights requested, and fallback. A loaded font does not prove which face rendered
every glyph; check a rendered frame with the real copy. A static Regular file does
not provide other weights (no synthetic bold).

## Diagnose a typography complaint

Use the affected frame and its playback window. Separate:

1. **Resource:** fallback, missing glyph, wrong regional form, synthetic weight.
2. **Hierarchy and reading:** role ambiguity, weak contrast, cramped spacing,
   unintended wrap, too little reading time.
3. **Content and fit:** density or treatment that weakens the subject, voice, or
   atmosphere.

Fix the earliest applicable cause and review the result. When both face and
typesetting are plausible causes, compare a face-only change and a treatment-only
change before combining them. Record location, observation, impact, change, and
evidence in VERIFY.md.
