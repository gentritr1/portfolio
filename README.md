# Gentrit Rashiti - portfolio

Public address: https://www.gentrit.tech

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
- `src/styles/site.css`: the whole design, in one file. DESIGN.md explains it.
- `vite.config.ts`: the plugin that turns the above into files.
- `public/`: only files a page uses; `node scripts/unused.mjs` fails otherwise. Captures not on the site are in
  `design/captures/`.
- `scripts/images.py`: cuts every image size from the full captures and records them in `src/content/images.json`.
- `scripts/font.py`: cuts the font to the characters in site.css's `unicode-range`. A test fails when copy needs a new one.
- `cv/`: the CV and sharing card; see its README.

## Hosting

Vercel builds with `npm run build` and serves `dist/`. No functions, no image service. `vercel.json` holds the headers and the
redirects from old addresses; an unknown address gets `404.html` with status 404.

- `/assets/`: hashed names, cached for a year. Fonts and screens: a day, then checked in the background. Change the file name
  when a new image must appear at once.
- HTML, CV: checked on every visit.
