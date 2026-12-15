---
name: reel-cover
description: Make a 9:16 Instagram reel cover for Akash in his house cover style (a small kicker line, then one big word on an Otoma8-lime band with his head overlapping it), using a never-reused photo of him, and generate a new photo of him with Higgsfield when none is left. Use for every finished reel, and whenever asked for a cover, thumbnail, or reel cover image.
---

# Reel cover

Every reel Akash publishes gets a cover. Deliver it with the final MP4 from
`short-form-edit` or `edit-video`, or on its own when he asks.

The cover library lives in `video-projects/reel-covers/`, which is gitignored and
private:

| Path | Contents |
| --- | --- |
| `source/aNN.png` | Photos of Akash (756x1344, 9:16, plain light studio wall). Never reuse one. |
| `unusable.json` | Photo IDs to skip (for example a03, a full-body shot with the head too small). |
| `covers.json` | One entry per cover, in posting order. This is the registry of used photos. |
| `work/plates/` | Prepared plates: `aNN_bg.png`, `aNN_fg.png` (person cutout), `meta.json`. |
| `assets/` | Fonts, brand logos (`assets/logos/`), Otoma8 files. |
| `out/NN-slug.png` | Finished covers, 1080x1920. |

The scripts are in this skill's `scripts/` folder. Run them from the repo root.

## Style rules (approved by Akash, do not drift)

- 9:16 only, 1080x1920.
- The layout is a kicker line (small, 4–6 words), then **one big word or phrase**
  behind his head. Nothing else: no Otoma8 logo, no subtitle pill, no bottom text.
- Big-word styles:
  - `sans`: Archivo Black on a solid lime `#CDF557` block. Use it for tech and punchy topics.
  - `serif`: Playfair Display italic with a lime underline band. Use it for story and soft topics.
  - Alternate the two styles across the grid.
- The wall must look the same light neutral grey on every cover. `prep.py` flattens
  and recolours the background to BGR (236, 236, 237) and never touches the person;
  generated photos often come out greyer or warmer, so always prepare them with it.
- Add a ✦ sparkle at the top-right of the big word.
- Add a company logo badge only when the topic names that company and its logo
  is in `assets/logos/`.
- Keep all text inside the centre 3:4 area (y 240–1680) so the profile grid never
  crops it. The renderer already does this.
- Write in English. The copy must match what the reel actually says: never invent
  claims, numbers or stories. If unsure, ask Akash for a one-line summary.

## Steps for a new cover

1. **Copy.** Write `kicker`, `big` and `style` from the reel's transcript or
   script. Keep `big` to 1–3 words. Use a founder voice where the reel supports it
   (see the founder-positioning memory).
2. **Pick a photo.** Run `node .agents/skills/reel-cover/scripts/status.mjs video-projects/reel-covers`.
   Choose an unused photo whose pose or prop fits the topic. Check it against the
   neighbours in the 3-column grid (left, right, above, below): no shared outfit
   colour or pose such as arms folded, hand on chin or pointing. If no photo
   fits, generate one (next section).
3. **Prepare the plate** (only for new photos):
   `.agents/skills/effects/.venv/bin/python .agents/skills/reel-cover/scripts/prep.py video-projects/reel-covers/source video-projects/reel-covers/work/plates aNN`.
   If `.venv` is missing, create it with Python 3.12 and
   `pip install -r .agents/skills/effects/requirements.txt`.
4. **Add the entry** to `covers.json`:
   `{"n", "topic", "photo", "style", "kicker", "big", "sub": "", "logo"?}`.
5. **Render** with `node .agents/skills/reel-cover/scripts/render.mjs video-projects/reel-covers <n>`.
6. **Verify.** Look at the PNG yourself. Check that the big word is readable
   despite the head overlap, nothing is clipped, the cutout edge is clean
   around the hair, and the logo badge doesn't cover the face. Then run
   `bash .agents/skills/reel-cover/scripts/grid.sh video-projects/reel-covers`
   and look at `work/grid.jpg` to check that neighbours differ.
7. **Deliver** the absolute path of the cover with the reel.

## Generating a new photo with Higgsfield

Akash approved Higgsfield for photos of himself, but **every generation spends his
credits, so quote the cost and get his OK first**.

His setup is recorded in `video-projects/reel-covers/higgsfield.json`:
- **Reference:** his selfie `akash.jpg`, already uploaded. Pass its `reference_media_id`
  in `params.medias` with role `image_references`. He builds his own images from this
  one photo. Don't create an Element or train a Soul unless he asks.
- **Model:** `nano_banana_3` (Akash's choice), aspect ratio `9:16`, about 0.5 credits per
  photo at 1k (re-quote it each time).

Steps:
1. Call `balance`. If the account shows 0 credits, the connector is probably
   signed into the wrong Higgsfield account. Ask him to reconnect it.
2. Write the prompt in Akash's chosen **creative studio** style, inspired by Zeel's
   covers: he is *doing something* with a **big prop that signals the topic**,
   not just standing and facing the lens. About half the photos should have him
   looking away (at a laptop, phone or off-camera screen) so they feel caught
   mid-work. Good props: a stack of CRT monitors to sit on, a giant phone prop,
   a whiteboard with boxes and arrows, a podcast mic on a boom arm, a game
   controller, a laptop with headphones, a bean bag with a tablet, an armchair
   with coffee, or the actual product the reel is about. Keep the plain wall
   (Akash chose studio over real locations). Template:
   > Photo of the man in the reference photo, same face and hairstyle,
   > `<action with a big topic prop>`, `<gaze: at camera | at the prop | off-camera>`,
   > `<expression>`, wearing `<outfit not already in the grid's neighbours>`.
   > Plain light grey-white seamless studio background, soft even studio lighting,
   > sharp focus, photorealistic editorial portrait, his head in the upper third
   > of the frame with clear empty wall above, vertical 9:16.

   Keep `photos.json` up to date with a one-line description of each new photo
   (outfit, pose, prop, gaze) so the next pick doesn't require opening every image.
3. Call `estimate_image_cost`, tell Akash the cost, and after he says yes generate
   with the `quote_ref`. Wait with `jobs_wait`.
4. Download the result into `video-projects/reel-covers/source/` as the next
   `aNN.png`, resized to 756x1344. Check that the face matches him; if it
   doesn't, regenerate only with his OK. Then continue from step 3 of the cover
   steps.

If the reference upload has expired or is missing, upload
`assets/reference/akash.jpg` again (`media_upload`, a curl PUT with the
`If-None-Match: *` header, then `media_confirm`) and update `higgsfield.json`.
