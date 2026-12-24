---
name: Gentrit Rashiti Portfolio
description: A list of products and one frame that changes shape between their real screens.
colors:
  ground: "light-dark(#fafafa, #0b0b0b)"
  ink: "light-dark(#121212, #f2f2f2)"
  soft: "light-dark(#5c5c5c, #a6a6a6)"
  line: "light-dark(#dcdcdc, #2b2b2b)"
  well: "light-dark(#efefef, #171717)"
typography:
  all: { fontFamily: "Archivo, Arial, sans-serif", body: "17px/1.5", floor: "16px", headingWeight: 600 }
---

# Design

**The idea.** The products are the picture. The page itself is black, white and one typeface; every colour on it is taken from
a product and appears only on the ground behind that product's screen (`tint` in `src/content/cases.ts`). Text on a tint is
black or white, whichever has more contrast (`inkOn`).

**The moment.** On a desktop, the ten names stay put and one frame changes shape between their screens: a wide window becomes a
phone and back. Moving across the frame scrubs that product's screens; the left and right arrow keys do the same. Opening a
case carries the frame's screen to the next page. Without a mouse, or under 1088 px, the same list becomes tiles, each with a
part of the screen that can be read at that size.

**Show it.** The three rules refuse first and accept second, so a visitor meets the rule instead of reading about it. Numbers
are drawn to scale. A decision points at the place on the screen it changed.

## Rules

- Real screens only. "Real product screens, invented data." where PRODUCT.md asks for it.
- One stylesheet, in this order: ground, bar, home, rules, results, lists, case, reader. A new colour or size needs a reason
  that the existing ones cannot meet.
- Nothing under 16 px outside a product screen. Text is never cut with an ellipsis.
- Icons are Phosphor paths used as masks, so they take the text's colour.
- The identity mark is `public/mark.svg`, the favicon.

## Motion

- Motion answers an action. Nothing moves on load, on scroll, or by itself. No 3D, particles or scroll-driven scenes.
- 120 to 200 ms for feedback, 300 to 420 ms when something travels, always on `--out`. Only `transform`, `clip-path` and
  `opacity` travel.
- Any movement can be interrupted; the last input wins. A pointer crossing the list towards the frame does not change it
  (120 ms).
- Keys do not animate. With reduced motion nothing travels and every state stays reachable.
