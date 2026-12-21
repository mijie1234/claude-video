# Little Explorer World 🧭

A bilingual (**Bahasa Melayu / English**) 3D educational adventure game for children aged **3–6**.
Runs in any modern browser on phones, tablets and computers. Built with **Three.js** + **Vite**, no external assets
(all 3D models are built from primitives, music and sound effects are synthesized, and the voice narration is
recorded and bundled with the game), so it works offline once loaded.

## Play / develop

```bash
npm install
npm run dev            # local dev server (open the printed URL, also on your phone via LAN)
npm run build          # production build in dist/
npm run build:single   # one self-contained HTML file in dist-single/index.html
npm run preview        # serve the production build
```

## What's inside

| Area | Features |
| --- | --- |
| **3D main menu** | Four floating 3D buttons in a meadow, Pip the explorer mascot (waves, jumps, celebrates), language switch (BM/EN), sound toggle, progress trophy, parent area |
| **ABC Adventure** | *Learn A–Z* (big 3D letters + picture, tap to hear pronunciation, translation shown), *Letter Match* (picture that starts with a letter), *First Letter*, *Spelling* (missing letter for ages 3–4, full word for ages 5–6) |
| **Math Adventure** | Counting (tap each object to count aloud), number recognition 1–20, shapes, colors, more/less, adding, taking away, patterns – all adjusted to age |
| **Coloring World** | 10 pages (animals, vehicles, fruits & veg, characters), 21-colour palette, tap-to-fill, eraser, reset, save to *My Artwork*, view / continue / delete / download PNG |
| **Adventure Map** | Five floating island worlds – Sunny Village, Animal Forest, Candy Island, Space Adventure, Magic Castle – each with 4–5 missions, stars, sequential unlocking and a celebration when a world is completed |
| **Rewards** | Stars for every round and mission, 11 badges, progress screen. Wrong answers never cost anything: Pip encourages, and after two tries the right answer gently glows |
| **Parents** | Grown-up gate (multiplication question), child age 3/4/5/6, language, sound / music / voice toggles, learning summary, reset progress, privacy note |

### Age adaptation
* **3–4:** recognition and counting (numbers up to 5/10, 3 choices, basic shapes and colours)
* **4–5:** numbers and comparisons (more/less, more shapes and colours)
* **5–6:** addition, subtraction, patterns, full-word spelling, numbers up to 20

### Privacy
No ads, no accounts, no network calls, no analytics. Progress and artwork are stored only in the browser's
`localStorage` on the device.

### Notes
* Voice narration is recorded with ElevenLabs (English: "Emma – Bright Kids Educator", Bahasa Melayu:
  "Aisyah – Patient Malay School Tutor"). Each language is one audio sprite in `src/narration/` (`<lang>.mp3` + a
  manifest of clip offsets), and sentences are assembled from clips (e.g. *"Find the letter"* + *"B"*).
  The recordings are slowed to 85% speed for small children (pitch kept; `TEMPO` in `scripts/build-narration.py`).
  If a sentence has no recording or the audio can't load, the device's built-in speech voice is used instead.
* To re-record after changing text: `node scripts/narration-script.mjs` writes the recording script to
  `scripts/narration/`. Record each `*.prompt.txt` as one take (eleven_multilingual_v2), save it as `<take>.mp3`
  (e.g. `en-vocab-01.mp3`) in one folder, then run
  `python3 scripts/build-narration.py <folder>` (needs ffmpeg + numpy) to rebuild the sprites.
* If WebGL is unavailable the game switches to a simpler 2D view so every activity still works.
* Browsers only allow sound after a tap, so the game starts with a big *Tap to start* button.

## Selling it online

`npm run build:site` builds a complete shop into `dist-site/`: a bilingual sales page, a free demo at `/demo/`
and the full game at `/play/`, unlocked after a Stripe payment or with an access code from `/admin/codes` (Cloudflare Worker in `worker/` + `wrangler.jsonc`, or Cloudflare Pages `functions/`, or Netlify; shared logic in `server/`).
Step-by-step setup (in Bahasa Melayu): **[SELLING.md](SELLING.md)**.

## Code map

```
src/
  main.js            boot, loading screen, first-run setup, router, error handling
  scene3d.js         the shared 3D world: sky, meadow, 3D menu, map islands, activity stage, camera, picking
  models.js          toon-shaded 3D models built from primitives (Pip, fruit, animals, shapes, castle, rocket…)
  stage.js           activity stage API (3D, with DOM fallback)
  questions.js       question generators for every activity, age-adaptive
  screens/           menu, abc, math, quiz (generic runner), coloring, map, progress, parents
  i18n.js            all English / Bahasa Melayu text
  data.js            alphabet words, spelling words, worlds & missions, badges
  coloring-pages.js  SVG line-art pages
  audio.js           voice (recorded clips, device speech fallback), synthesized SFX and background music
  narration.js       loads and plays the recorded narration sprites
  narration/         en / ms narration audio + clip manifests
  rewards.js         stars, badges, unlocking
  edition.js         demo vs full edition (what the free demo includes, grown-up purchase screen)
  state.js           local save data
```
