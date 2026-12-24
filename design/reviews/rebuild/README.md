# The rebuilt site

Eleven static pages: the home page and ten cases. Each one is HTML made at build time, with its stylesheet inside it, one
font, and one small script (under 3 KB compressed) that adds the parts HTML cannot do. The site works without the script.

    npm ci
    npm run dev        # http://localhost:5173
    npm run build      # type-checks, then writes dist/
    npm test           # regression and stress tests against dist/ (needs Google Chrome)
    npm run preview    # dist/ served with vercel.json's rules, http://127.0.0.1:4180
    npm run bench -- before=../old after=.    # both builds under the same conditions

## Where things are

- `src/content/`: every fact, name, link and screen. CONTENT.md is the source; pages hold no copy of their own beyond labels.
- `src/pages/`: the home and case templates. TSX, rendered once by `src/render.tsx`. React never reaches the browser.
- `src/client/`: what the script adds. `index` is the home stage, `rule` the three rules, `reel` a case's screens, `reader` the
  Read to Feed demo, which loads only when it comes near.
- `src/styles/site.css`: the whole design, in one file.
- `vite.config.ts`: the plugin that turns the above into files.
- `public/`: only files a page uses; `node scripts/unused.mjs` fails otherwise. Captures not on the site are in
  `design/captures/`.
- `scripts/images.py`: cuts every image size from the full captures and records them in `src/content/images.json`.
- `scripts/font.py`: cuts the font to the characters in site.css's `unicode-range`. A test fails when copy needs a new one.

## Design

The products are the picture. The page itself is black, white and one typeface; every colour on it is taken from a product and
appears only on the ground behind that product's screen (`tint` in `src/content/cases.ts`).

On a desktop, the ten names stay put and one frame changes shape between their screens. Moving across the frame scrubs that
product's screens; the left and right arrow keys do the same. Opening a case carries the frame's screen to the next page.
Without a mouse, or under 1088 px, the same list becomes tiles, each with a part of the screen that can be read at that size.

- Real screens only, with "Real product screens, invented data." where PRODUCT.md asks for it.
- Nothing under 16 px outside a product screen, and no text cut with an ellipsis.
- Motion answers an action. Nothing moves on load, on scroll or by itself. No 3D or particles.
- 120 to 200 ms for feedback, 300 to 420 ms when something travels. Any movement can be interrupted; the last input wins.
- Keys do not animate. With reduced motion nothing travels and every state stays reachable.

## Measured against the site it replaces

Commit b3071db against this branch, 2026-12-24. Same machine (macOS, AC power), same Chrome, same local server, runs
interleaved; medians of 3 runs (case opening: 5, leak: 1 run of 20 visits). The old build ran twice in every round, and
"Before" shows both medians: the gap between them is the noise. Every run is in `final-*.json`, pictures are in `before-after/`.

| | Before | After | Change |
|---|---|---|---|
| **Home, phone, slow 4G, 4x slower CPU** | | | |
| First paint | 1,608 / 1,644 ms | 384 ms | -76% |
| Main content shown (LCP) | 1,804 / 1,816 ms | 528 ms | -71% |
| Script time | 262 / 302 ms | 6 ms | -98% |
| Main-thread time | 970 / 1,086 ms | 230 ms | -76% |
| Downloaded | 799 KB | 220 KB | -72% |
| JavaScript | 239 KB | 2.7 KB | -99% |
| **Case page, phone, slow 4G, 4x slower CPU** | | | |
| Main content shown (LCP) | 2,856 / 2,888 ms | 528 ms | -82% |
| Fully loaded | 3,297 / 3,336 ms | 665 ms | -80% |
| Downloaded | 634 KB | 86 KB | -86% |
| **Home, desktop, fast network** | | | |
| Main content shown (LCP) | 156 / 164 ms | 64 ms | -59% |
| Downloaded at load | 1,155 KB | 114 KB | -90% |
| Downloaded once the pointer moves | 1,155 KB | 632 KB | -45% |
| Downloaded after a full scroll | 2,553 KB | 648 KB | -75% |
| **Running** | | | |
| Main-thread time per scrolled frame, phone | 2.45 / 2.41 ms | 0.71 ms | 3.4x less |
| Main-thread time per scrolled frame, desktop | 0.91 / 1.33 ms | 0.43 ms | 2.1 to 3.1x less |
| Main thread busy at rest, desktop | 6.2 / 5.6% | 0.02% | |
| Dropped frames | 0 | 0 | same |
| Slowest interaction (a fold-out), phone | 64 / 56 ms | 56 ms | same |
| **Opening a case from home, phone, 4x slower CPU** | | | |
| Picture shown, slow 4G | 806 / 807 ms | 166 ms | -79% |
| Text shown, slow 4G | 61 / 61 ms | 166 ms | **slower** |
| Text shown, fast network | 50 / 47 ms | 135 ms | **slower** |
| **Memory added over an empty tab** | | | |
| Desktop, loaded | 295 / 295 MB | 19 MB | -94% |
| Desktop, pointer moved over the first screen | 351 / 355 MB | 190 MB | -46% |
| Desktop, then scrolled to the end | 563 / 536 MB | 179 MB | -67 to -68% |
| Phone, loaded | 84 / 85 MB | 1 MB (noise is about 5) | over -90% |
| Phone, scrolled to the end | 277 / 220 MB | 42 MB | -81 to -85% |
| Script memory left behind per case visit | 17.4 / 18.9 KB | 0.0 KB | no leak |

A case is now a page of its own, so its text waits for that page; the old site already held every case in its 239 KB script.

### Tried and dropped

- Skipping layout off screen (`content-visibility`): 85 ms less main-thread work on the slowed phone, no change to LCP, but a
  scrollbar that changes length and blank sections in full-page captures.
- AVIF: about 4 KB less for the first phone picture, twice the image files.
- Prerendering cases, or no page transition: no difference beyond noise.
- Kept: fetching a case when its tile comes on screen. Case opening on slow 4G went from 291 ms to 125 to 166 ms.

### Not checked

Real phones, Safari, Firefox, and a real Vercel deployment. All numbers come from headless Chrome on one Mac.
