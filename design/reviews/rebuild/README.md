# The rebuild, measured against the site it replaced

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
