import images from './images.json'

export interface Screen {
  /** The full capture in public/. The sizes cut from it are in images.json (scripts/images.py makes both). */
  src: keyof typeof images
  name: string
  line: string
  alt: string
  /** The point on this screen, as fractions of it, that shows one of the case's decisions. */
  mark?: { decision: number; x: number; y: number }
}
export interface Link { label: string; href: string }
export interface Case {
  slug: string
  name: string
  kind: string
  years: string
  role: string
  /** The ground its screens stand on: the product's own colour. */
  tint: string
  heading: string
  result?: string
  /** The screens show invented data, and the page says so. */
  invented?: boolean
  /** The screens the home page shows, by index, the first one leading. */
  stage: number[]
  /** Store reach, linked to the public listing that shows it (checked 2026-10-27). */
  reach?: Link
  numbers?: { value: string; to?: string; label: string }[]
  context?: { product: string; users: string; role: string; time: string }
  problem?: { title: string; items: string[] }
  decisions?: string[]
  differently?: string
  story?: { heading: string; context: string; decision: string; evidence: string; tradeoff: string }
  layersTitle?: string
  layers?: { title: string; stack: string; description: string }[]
  engineering?: { title: string; items: string[] }[]
  record?: { title: string; rows: { when: string; what: string; lines: string[] }[] }
  links?: Link[]
  screens: Screen[]
}

/** Every fact here is sourced in CONTENT.md. The order is the order of the home page. */
export const cases: Case[] = [
  {
    "slug": "care-platform",
    "name": "Care-management platform",
    "kind": "Remote patient monitoring",
    "years": "2023–26",
    "role": "Web and mobile; since 2026 also the server",
    "tint": "#3c807e",
    "heading": "Rebuilding a live care platform, one tested screen at a time.",
    "result": "One screen went from first note to merged in one working day, and the same test passed on both apps.",
    "invented": true,
    "stage": [
      3,
      0,
      1,
      2
    ],
    "numbers": [
      {
        "value": "16",
        "to": "2",
        "label": "Queries in one billing report"
      },
      {
        "value": "4",
        "label": "Languages: EN, DE, ES, TR"
      },
      {
        "value": "41",
        "label": "Design-system components underneath"
      }
    ],
    "context": {
      "product": "A care-management platform for remote patient monitoring (RPM) and chronic care management (CCM).",
      "users": "Care teams in many client organizations, who use it every day for vitals, care plans, labs, billing claims and calls.",
      "role": "Frontend on the Vue app since 2023, then the move to React and the rules and merge gates it runs inside; the Laravel API since 2026.",
      "time": "2023 to now; the React migration since 2026"
    },
    "problem": {
      "title": "One check that failed, and why that was right",
      "items": [
        "On the patient compliance screen, the route-rules check failed before merge: the plan still listed the route as not started, but React code already owned it. The work went back, the plan was fixed, and the same check passed."
      ]
    },
    "decisions": [
      "Move one route at a time, never the whole app.",
      "Write down every behaviour of the old screen first. Old bugs are written down, not copied.",
      "Write the test on the old app before any new code. The same test file then runs against both apps.",
      "AI agents build inside written rules. Automatic checks decide. A person approves each change."
    ],
    "story": {
      "heading": "Keep each organization’s records separate.",
      "context": "Care teams use device vitals, care plans, labs and billing records in one platform. Many organizations share it, with different roles and timezones.",
      "decision": "The Laravel API enforces organization boundaries and role checks. Backend work also covers timezone fixes, enrollment drafts and the lab catalog.",
      "evidence": "One billing report went from 16 database queries to 2 and no longer times out.",
      "tradeoff": "That result describes one report, not the entire API. The platform rewrite remains a team effort and is in progress."
    },
    "layers": [
      {
        "title": "The interface",
        "stack": "React 19 · TypeScript",
        "description": "Patient profiles, care plans, labs and vitals. A route-by-route move from Vue to React."
      },
      {
        "title": "The boundaries",
        "stack": "TanStack Query · Zustand · Zod",
        "description": "Separate tenant data, roles and timezones, with parity tests across both frontends."
      },
      {
        "title": "The backend",
        "stack": "Laravel · MySQL · Redis",
        "description": "Enrollment drafts, a lab catalog and multi-tenant security. One billing report reduced from 16 queries to 2."
      }
    ],
    "engineering": [
      {
        "title": "Checks on every change",
        "items": [
          "Types (typecheck)",
          "Lint and format (lint)",
          "Unit tests (test:unit)",
          "Production build (build)",
          "Route rules (registry:check): failed once, then passed"
        ]
      },
      {
        "title": "From the calendar screen's test file",
        "items": [
          "/appointments opens on the current week in Week view",
          "the arrows step one week and the header follows",
          "Today returns the calendar to the current week",
          "cancelled items are hidden until Show cancelled is on"
        ]
      }
    ],
    "record": {
      "title": "One screen, one working day",
      "rows": [
        {
          "when": "11:37",
          "what": "Old app",
          "lines": [
            "D-2   An export failure is reported to the user.",
            "old   console.error only",
            "new   An error toast; the button re-enables"
          ]
        },
        {
          "when": "12:01",
          "what": "Test first",
          "lines": [
            "/**",
            " * One spec, both applications. `E2E_BASE_URL`",
            " * selects the origin; nothing here branches on",
            " * which one answered.",
            " */"
          ]
        },
        {
          "when": "12:55",
          "what": "Agents build",
          "lines": [
            "Build the compliance-tracker feature module",
            "and its route",
            "",
            "13 files changed, 1452 insertions(+)",
            "Co-Authored-By: Claude Opus 5"
          ]
        },
        {
          "when": "Before merge",
          "what": "Checks",
          "lines": [
            "npm run migration:check      exit 1  failed",
            "FEATURE_SOURCE_BEFORE_BUILDING: /compliance-tracker",
            "is planned but React source already owns it.",
            "npm run migration:check      exit 0  passed"
          ]
        },
        {
          "when": "15:40",
          "what": "Person approves",
          "lines": [
            "15:25  same test, old app     passed",
            "15:25  same test, new app     passed",
            "15:40  approved and merged by a person"
          ]
        }
      ]
    },
    "screens": [
      {
        "src": "/showcase/care-dashboard/overview.webp",
        "name": "Care team dashboard",
        "line": "Patients by program and patient engagement by calls and text messages",
        "alt": "Care team dashboard: patients by program and patient engagement by calls and text messages. Invented data."
      },
      {
        "src": "/showcase/care-dashboard/vitals-graph.webp",
        "name": "Vitals and labs",
        "line": "One patient's glucose graph, with a 7-day trend",
        "alt": "The vitals and labs screen for one patient, with the glucose graph open: the latest reading of 146 mg/dL and a 7-day trend line from Sep 26 to Oct 2, with one high reading of 192 mg/dL marked in red. Invented data."
      },
      {
        "src": "/showcase/care-dashboard/claims.webp",
        "name": "Claims",
        "line": "Claims that need another look stand out.",
        "alt": "Claims for one month: counts by status, filters for updated claims and claims that need attention, and each claim with its program, CPT codes and status. Invented data."
      },
      {
        "src": "/showcase/care-dashboard/appointments-week.webp",
        "name": "Care team calendar",
        "line": "A care team’s week on one calendar.",
        "alt": "Care team calendar for one week: calls, video calls and office visits for each patient. Invented data."
      }
    ]
  },
  {
    "slug": "bayyinah-tv",
    "name": "Bayyinah TV",
    "kind": "Video-learning platform",
    "years": "2023–26",
    "role": "Frontend, core team",
    "tint": "#a84430",
    "heading": "A video-learning platform, rebuilt from scratch with live streams.",
    "result": "The rebuild ships 34 routes, 270+ components and 25 stores, live on the web and in both app stores, in English and Arabic.",
    "reach": { "label": "100K+ Google Play downloads", "href": "https://play.google.com/store/apps/details?id=com.zombiesoup.bayyinah" },
    "stage": [
      0,
      1,
      2,
      4,
      5
    ],
    "numbers": [
      {
        "value": "34",
        "label": "Routes in the Nuxt 3 rebuild"
      },
      {
        "value": "270+",
        "label": "Components, 25 stores"
      },
      {
        "value": "EN / AR",
        "label": "Right-to-left layout"
      }
    ],
    "context": {
      "product": "Bayyinah TV, a video-learning platform: courses, a scripture reader, on-demand video and live streams.",
      "users": "Members of an online learning community, on the web and in the iOS and Android apps.",
      "role": "Frontend, on the core team of the rebuild.",
      "time": "2023 to 2026"
    },
    "problem": {
      "title": "Constraints",
      "items": [
        "One web app serves the browser and runs inside both native store apps.",
        "English and Arabic, with a complete right-to-left layout.",
        "Paid content: web and in-app subscriptions, gifts and promo codes."
      ]
    },
    "decisions": [
      "Rebuild the second version on Nuxt 3 from an empty template, rather than carry the first one forward.",
      "Live streams on AWS IVS with realtime chat and moderation, and an HLS player with a paywall for premium content.",
      "Stripe, Apple and Google subscriptions, gifting and promo codes in the same flow."
    ],
    "story": {
      "heading": "Rebuilt from an empty template, organized by feature.",
      "context": "Version two moved to Vue 3 and Nuxt 3, and had to carry much more: live streams, subscriptions, gifting and an Arabic, right-to-left interface. The first version’s template was hard to extend that far.",
      "decision": "Instead of upgrading the old template in place, the team started from an empty Nuxt 3 project with a cleaner, feature-based structure built for the larger product.",
      "evidence": "The rebuild covers 34 routes, 270+ components and 25 stores, and the same web app runs in the browser and inside both store apps.",
      "tradeoff": "Every screen had to be rebuilt. No downtime or retention figures are available for the switch."
    },
    "layers": [
      {
        "title": "The experience",
        "stack": "Nuxt 3 · Vue 3 · Pinia",
        "description": "A full rebuild in English and Arabic. The same web app runs inside the native mobile apps."
      },
      {
        "title": "The live layer",
        "stack": "AWS IVS · HLS · Pusher",
        "description": "Adaptive video playback, realtime chat and moderation connect the player to the live room."
      },
      {
        "title": "The membership",
        "stack": "Stripe · Apple · Google",
        "description": "Subscriptions, gifting and promo codes, with a paywall for premium content."
      }
    ],
    "engineering": [
      {
        "title": "Scale of the rebuild",
        "items": [
          "34 routes",
          "270+ components",
          "25 Pinia stores",
          "Full right-to-left layout for Arabic"
        ]
      }
    ],
    "links": [
      {
        "label": "Website",
        "href": "https://bayyinahtv.com/"
      },
      {
        "label": "App Store",
        "href": "https://apps.apple.com/us/app/bayyinah-tv/id1530635769"
      },
      {
        "label": "Google Play",
        "href": "https://play.google.com/store/apps/details?id=com.zombiesoup.bayyinah"
      }
    ],
    "screens": [
      {
        "src": "/showcase/bayyinah/web-01.webp",
        "name": "Landing page",
        "line": "The hero, with the app on a laptop, a monitor and phones",
        "alt": "Bayyinah TV landing page: \"Quran Studies Made Simple\" hero with the app on a laptop, a monitor and phones"
      },
      {
        "src": "/showcase/bayyinah/web-02.webp",
        "name": "Library: Subject",
        "line": "Library tabs, search, filters and a row of course cards",
        "alt": "Bayyinah TV library, Subject tab: library tabs, search, filters and a row of course cards",
        "mark": {
          "decision": 1,
          "x": 0.5139,
          "y": 0.6289
        }
      },
      {
        "src": "/showcase/bayyinah/web-03.webp",
        "name": "Library: Arabic",
        "line": "Beginner courses and the flagship Arabic program",
        "alt": "Bayyinah TV library, Arabic tab: beginner courses and the flagship Arabic program"
      },
      {
        "src": "/showcase/bayyinah/web-04.webp",
        "name": "Library: Stories",
        "line": "Filters by prophet and a row of story courses",
        "alt": "Bayyinah TV library, Stories tab: filters by prophet and a row of story courses"
      },
      {
        "src": "/showcase/bayyinah/web-05.webp",
        "name": "Series page",
        "line": "Episode list in a side column, series summary and video cards",
        "alt": "Bayyinah TV series page: episode list in a side column, series summary and video cards"
      },
      {
        "src": "/showcase/bayyinah/web-06.webp",
        "name": "Pricing",
        "line": "Choose Your Plan, with a monthly and annual switch",
        "alt": "Bayyinah TV pricing: \"Choose Your Plan\" with a monthly and annual switch and the Premium plan",
        "mark": {
          "decision": 2,
          "x": 0.7701,
          "y": 0.2511
        }
      },
      {
        "src": "/showcase/bayyinah/store-01.webp",
        "name": "Home",
        "line": "The App Store frame for the home screen",
        "alt": "App Store frame: \"Quran Studies Made Simple\" with the Bayyinah TV home screen on an iPhone"
      },
      {
        "src": "/showcase/bayyinah/store-02.webp",
        "name": "Surah by surah",
        "line": "The surah list and the video player",
        "alt": "App Store frame: \"Study the Quran Surah by Surah\" with the surah list and the video player"
      }
    ]
  },
  {
    "slug": "read-to-feed",
    "name": "Read to Feed",
    "kind": "Children's reading app",
    "years": "2022–25",
    "role": "Mobile, iOS and Android",
    "tint": "#347b85",
    "heading": "Kept a children's reading app shipping for four years.",
    "result": "About 14 releases to both stores, and React Native 0.63 to 0.81 through three major upgrades.",
    "stage": [
      0,
      1,
      2,
      3
    ],
    "numbers": [
      {
        "value": "≈14",
        "label": "Releases to both stores"
      },
      {
        "value": "0.63",
        "to": "0.81",
        "label": "React Native, three major upgrades"
      },
      {
        "value": "3",
        "label": "Languages"
      }
    ],
    "context": {
      "product": "Read to Feed, a children's reading app for iOS and Android.",
      "users": "Children who read, scan their own books and earn badges, and the parents who verify their accounts.",
      "role": "Mobile developer, iOS and Android.",
      "time": "2022 to 2025"
    },
    "problem": {
      "title": "What broke",
      "items": [
        "Custom fonts in EPUB books did not render on Android through epubjs-react-native."
      ]
    },
    "decisions": [
      "Fork the library and add a native WebView prop, so custom fonts render on Android.",
      "Keep maintained forks of epubjs-react-native and react-native-pdf in production, instead of waiting for upstream fixes."
    ],
    "layers": [
      {
        "title": "The application",
        "stack": "React Native · Redux Toolkit",
        "description": "Reading progress, quizzes, badges and streaks across iOS and Android, in three languages."
      },
      {
        "title": "The reader",
        "stack": "PDF · EPUB · epub.js",
        "description": "Two reading formats, with maintained reader forks and three major React Native upgrades."
      },
      {
        "title": "The device",
        "stack": "Vision Camera · Firebase",
        "description": "ISBN barcode scanning, push notifications and deep links connect books with the reading app."
      }
    ],
    "engineering": [
      {
        "title": "Upgrades",
        "items": [
          "React Native 0.63 to 0.81, through three major upgrades",
          "About 14 releases to both stores"
        ]
      }
    ],
    "links": [
      {
        "label": "App Store (archived)",
        "href": "https://web.archive.org/web/20251124202817/https://apps.apple.com/us/app/read-to-feed/id1623561765"
      },
      {
        "label": "Google Play (archived)",
        "href": "https://web.archive.org/web/20260316164104/https://play.google.com/store/apps/details?id=com.heifer.rtf"
      },
      {
        "label": "epubjs-react-native and react-native-pdf forks on GitHub",
        "href": "https://github.com/gentritr1"
      }
    ],
    "screens": [
      {
        "src": "/mobile/reading-1.webp",
        "name": "My Books",
        "line": "Reading progress for each book",
        "alt": "Read to Feed store screenshot: My Books list with reading progress for The Tale of Peter Rabbit and Anne of Green Gables"
      },
      {
        "src": "/mobile/reading-3.webp",
        "name": "Reader",
        "line": "The chapter reader, with a Keep Reading sheet",
        "alt": "Read to Feed store screenshot: chapter reader with a Keep Reading sheet and the mascot",
        "mark": {
          "decision": 0,
          "x": 0.0207,
          "y": 0.1547
        }
      },
      {
        "src": "/mobile/reading-2.webp",
        "name": "Achievements",
        "line": "Eggs collected and quiz badges",
        "alt": "Read to Feed store screenshot: achievements screen with eggs collected and quiz badges"
      },
      {
        "src": "/mobile/reading-4.webp",
        "name": "New badge",
        "line": "Each egg earned helps a child in need",
        "alt": "Read to Feed store screenshot: New Badge pop-up for 50,000 eggs"
      }
    ]
  },
  {
    "slug": "design-system-react",
    "name": "Design System v2",
    "kind": "Token-driven React design system",
    "years": "2026",
    "role": "Design system",
    "tint": "#2454e8",
    "heading": "One shared library, checked before release.",
    "result": "41 components, 868 design values and 22 releases in 60 days, with 96.6% less JavaScript for a page that uses only the Button.",
    "invented": true,
    "stage": [
      1,
      2,
      3,
      0,
      5
    ],
    "numbers": [
      {
        "value": "41",
        "label": "Components"
      },
      {
        "value": "868",
        "label": "Design values in three tiers"
      },
      {
        "value": "22",
        "label": "Releases in 60 days"
      },
      {
        "value": "96.6%",
        "label": "Less JavaScript for a Button-only consumer"
      }
    ],
    "context": {
      "product": "Design System v2: the shared controls and layout parts for the new React dashboard of the care platform.",
      "users": "The developers and AI agents who build the new dashboard.",
      "role": "Frontend developer on the team that builds it.",
      "time": "2026, 22 releases in 60 days"
    },
    "problem": {
      "title": "Constraints",
      "items": [
        "Built to the WCAG 2.1 AA accessibility floor, with proof on a rendered screen.",
        "One source of design values for CSS, TypeScript and the Figma bundle.",
        "The dashboard that uses it is not in production yet, so claims stay at what the checks prove."
      ]
    },
    "decisions": [
      "Research first: five leading systems (Material, Carbon, Polaris, Atlassian, Primer), turned into written guides for the AI agents.",
      "The guides advise, but automatic checks decide. No guide can overrule a failed check.",
      "A check is trusted only after it is shown to fail."
    ],
    "layers": [
      {
        "title": "Research and agents",
        "stack": "Research corpus · Agent skills · Fresh reviewers",
        "description": "Studies and a large multi-agent audit of the old frontend became one best-practices guide. Agents work under written rules, and independent reviewers check each change."
      },
      {
        "title": "Tokens and components",
        "stack": "DTCG tokens · React 19 · CSS Modules",
        "description": "868 tokens in three tiers generate CSS, TypeScript and a Figma bundle. 41 components ship as a typed, versioned package."
      },
      {
        "title": "Evidence and adoption",
        "stack": "Playwright · axe · Executable gates",
        "description": "Rendered contrast checks and axe tests against WCAG 2.1 AA floors. The new dashboard adopts the system through one adapter layer."
      }
    ],
    "engineering": [
      {
        "title": "A check shown to fail",
        "items": [
          "Three pictures of the same card: expected, changed, and the difference. Only one button is one step darker.",
          "At Playwright's default tolerance of 0.2, 0 pixels differ. At tolerance 0, 13,442 pixels differ, so the check fails as it must."
        ]
      },
      {
        "title": "From one edit to a release",
        "items": [
          "Edit the token source",
          "Build",
          "Static gates",
          "Rendered evidence",
          "Consumer smoke test",
          "Release, only after the three check jobs pass"
        ]
      }
    ],
    "screens": [
      {
        "src": "/showcase/design-system/boards/board-02.webp",
        "name": "We write a value once. The build writes the rest.",
        "line": "One design value followed from source to screen",
        "alt": "One design value followed from source to screen. The brand colour #006992 is written once in core.tokens.json, named interactive.bg in semantic.tokens.json, written out by the build to CSS, JavaScript and the Figma bundle, read by the Button stylesheet, and shown on a real button whose computed background is rgb(0, 105, 146)."
      },
      {
        "src": "/showcase/design-system/boards/board-03.webp",
        "name": "Every variant and tone, measured in a browser.",
        "line": "Four variants by seven tones, each label's contrast measured",
        "alt": "A matrix of real buttons: four variants (solid, outline, ghost, link) by seven tones. Under each button is its measured label contrast, from 4.82 to 19.89 to 1, all above the 4.5 to 1 floor. Below, all 56 labels (rest and disabled) sit on one scale to the right of the floor, and one solid brand button is shown in five states: rest 6.11, hover 9.23, focus ring 6.11, disabled 5.16, loading 6.11."
      },
      {
        "src": "/showcase/design-system/boards/board-04.webp",
        "name": "A whole screen, built only from the parts.",
        "line": "A complete care-team screen made only from library parts",
        "alt": "A complete care-team screen made only from library parts: a sidebar, a search field, a page head with Export and Add person buttons, filter tabs, a program select, a date range field, a table of six invented people with avatars, program and status badges, progress bars and a row menu that is open, pagination, and a success toast. A list on the left names the 13 components on the screen."
      },
      {
        "src": "/showcase/design-system/boards/board-05.webp",
        "name": "Fields that show their state.",
        "line": "Real form parts in their states",
        "alt": "Real form parts in their states. On the left, the date range picker is open with two months, a presets list and Apply. On the right: an email field at rest, a name field in focus, a phone field with the error Enter the full number, a disabled ID field, an open program select with a disabled option, and a conditions combobox with two chosen values."
      },
      {
        "src": "/showcase/design-system/boards/board-06.webp",
        "name": "A check is trusted only after it is shown to fail.",
        "line": "Expected, changed, and the difference",
        "alt": "Three pictures of the same card: expected, changed, and the difference. In the changed picture only the Save plan button is one step darker. In the difference picture that button is red. At Playwright's default tolerance of 0.2, 0 pixels differ; at tolerance 0, 13,442 pixels differ, so the check fails as it must."
      },
      {
        "src": "/showcase/design-system/boards/board-07.webp",
        "name": "From one JSON edit to a release.",
        "line": "Six steps from edit to release, and 96.6% less JavaScript",
        "alt": "A six-step line from edit to release: Edit (tokens/source), Build (npm run build), Static gates, Rendered evidence, Consumer smoke, and Release, each with its real step names. Release runs only after the three check jobs pass. Below, a bar shows 186,949 bytes before and 6,386 bytes after, 96.6 percent less JavaScript for an app that imports only Button."
      }
    ]
  },
  {
    "slug": "viva-fresh",
    "name": "Viva Fresh",
    "kind": "Grocery and loyalty app",
    "years": "2023",
    "role": "Mobile",
    "tint": "#aa353b",
    "heading": "A grocery shop, delivery slots and loyalty in one mobile app.",
    "result": "Live in the App Store and on Google Play, taking grocery orders with a delivery slot.",
    "reach": { "label": "100K+ Google Play downloads", "href": "https://play.google.com/store/apps/details?id=com.zs.vivafresh" },
    "stage": [
      0,
      1,
      2
    ],
    "context": {
      "product": "Viva Fresh, a grocery shopping and loyalty app for iOS and Android, in Albanian.",
      "users": "Shoppers who order groceries for delivery and collect loyalty rewards.",
      "role": "Mobile developer.",
      "time": "2023"
    },
    "problem": {
      "title": "Constraints",
      "items": [
        "One codebase for the App Store and Google Play.",
        "Orders need a delivery slot and a delivery address.",
        "An Albanian interface."
      ]
    },
    "decisions": [
      "React Native with Redux Toolkit and Firebase, shipped to both stores from one codebase.",
      "Address search on a map for delivery, and delivery slots chosen at checkout.",
      "A loyalty programme and a wishlist in the same app."
    ],
    "layers": [
      {
        "title": "The shop",
        "stack": "React Native",
        "description": "Grocery shopping, loyalty and a wishlist in one mobile application."
      },
      {
        "title": "The order",
        "stack": "Redux Toolkit",
        "description": "Online grocery orders with delivery slots, from product selection to checkout."
      },
      {
        "title": "The delivery",
        "stack": "Maps · Firebase",
        "description": "Address search on a map connects an order to its delivery location."
      }
    ],
    "engineering": [
      {
        "title": "In the released app",
        "items": [
          "Online orders with delivery slots",
          "Loyalty programme and wishlist",
          "Address search on a map"
        ]
      }
    ],
    "links": [
      {
        "label": "App Store",
        "href": "https://apps.apple.com/us/app/viva-fresh/id1580739480"
      },
      {
        "label": "Google Play",
        "href": "https://play.google.com/store/apps/details?id=com.zs.vivafresh"
      }
    ],
    "screens": [
      {
        "src": "/mobile/grocery-1.webp",
        "name": "Home",
        "line": "Product categories and the latest products",
        "alt": "Viva Fresh store screenshot on iPhone: home with product categories and latest products, Albanian interface"
      },
      {
        "src": "/mobile/grocery-2.webp",
        "name": "Fresh",
        "line": "One category, with the cart total",
        "alt": "Viva Fresh store screenshot on iPhone: Fresh category with a product grid and the cart total"
      },
      {
        "src": "/mobile/grocery-3.webp",
        "name": "Cart",
        "line": "Quantities, discount and checkout",
        "alt": "Viva Fresh store screenshot on iPhone: cart with quantities, discount and checkout button"
      }
    ]
  },
  {
    "slug": "offday",
    "name": "Offday",
    "kind": "Time-off app",
    "years": "2026",
    "role": "Built with one other developer",
    "tint": "#f3d3da",
    "heading": "Time off, without the back-and-forth.",
    "invented": true,
    "stage": [
      2,
      3,
      6,
      5,
      8
    ],
    "numbers": [
      {
        "value": "About 200",
        "label": "Playwright tests, including security and tenant isolation"
      }
    ],
    "story": {
      "heading": "A shared calendar does not mean shared access.",
      "context": "Employees and managers use the same calendar, with different permissions. Each organization has its own workspace.",
      "decision": "Organization membership and roles are checked on the server. Private notes stay with the requester and managers, and are omitted from the assistant’s context.",
      "evidence": "Tests cover organization separation, permissions and private notes.",
      "tradeoff": "Built with one other developer. A working MVP, with commercial features still to finish."
    },
    "screens": [
      {
        "src": "/showcase/offday/offday-landing-hero.webp",
        "name": "Landing page",
        "line": "The headline, the pitch and the top of the product demo",
        "alt": "The top of Offday's landing page: Time off, without the back-and-forth., the pitch, Create your workspace and Try the live demo, and the top of the product demo"
      },
      {
        "src": "/showcase/offday/offday-landing-hero-demo.webp",
        "name": "Live demo",
        "line": "A vacation marked Approved and the toast Request approved",
        "alt": "The landing page's product demo after the approve click: a vacation marked Approved and the toast Request approved. The team calendar is up to date."
      },
      {
        "src": "/showcase/offday/offday-desktop-calendar.webp",
        "name": "Team calendar",
        "line": "Approved leave as one bar per week, a morning off marked AM, Columbus Day",
        "alt": "Offday team calendar for October 2026: approved leave as one bar per week, a morning off marked AM, Columbus Day, and the approvals queue with an Over limit flag on a Thanksgiving request"
      },
      {
        "src": "/showcase/offday/offday-desktop-approvals.webp",
        "name": "Approvals",
        "line": "Three pending with Approve and Decline, three approved and one declined",
        "alt": "Every November request in one list: three pending with Approve and Decline, three approved and one declined"
      },
      {
        "src": "/showcase/offday/offday-desktop-request.webp",
        "name": "Request review",
        "line": "Engineering would have two people off against a limit of one",
        "alt": "A pending vacation request opened for review: Engineering would have two people off against a limit of one, and the dialog names who else is away"
      },
      {
        "src": "/showcase/offday/offday-desktop-best-dates.webp",
        "name": "Best dates",
        "line": "Three windows that turn 3 vacation days into 6 days off around Veterans Day",
        "alt": "Find the best dates: three windows that turn 3 vacation days into 6 days off around Veterans Day, Thanksgiving and Christmas"
      },
      {
        "src": "/showcase/offday/offday-desktop-shifts.webp",
        "name": "Shifts",
        "line": "The week's shift grid after cover was assigned, with one Friday shift still needing cover",
        "alt": "The week's shift grid after cover was assigned, with one Friday shift still needing cover"
      },
      {
        "src": "/showcase/offday/offday-desktop-assistant.webp",
        "name": "Assistant",
        "line": "The workspace assistant answering who is off today and what is pending",
        "alt": "The workspace assistant answering who is off today and what is pending, from the workspace's own data"
      },
      {
        "src": "/showcase/offday/offday-desktop-calendar-dark.webp",
        "name": "Dark theme",
        "line": "The same October calendar and approvals queue in the dark theme",
        "alt": "The same October calendar and approvals queue in the dark theme"
      },
      {
        "src": "/showcase/offday/offday-landing-rest.webp",
        "name": "Built for rest",
        "line": "Best dates, who needs a break, heads-ups and bridge days",
        "alt": "The landing page's Same days off. More rest. section: Find the best dates, See who needs a break, A heads-up, not a wall, and Bridge days, spotted"
      },
      {
        "src": "/showcase/offday/offday-landing-features.webp",
        "name": "Features",
        "line": "The shared calendar, balances, roles, overlaps and private notes",
        "alt": "The landing page's Everything time off needs. Nothing it doesn't. section: the shared calendar, balances, clear roles, overlaps caught early and private notes"
      },
      {
        "src": "/showcase/offday/offday-landing-security.webp",
        "name": "Privacy and security",
        "line": "One request as four people see it, above six safeguards",
        "alt": "The landing page's Your company's data, kept in its lane. section: one request as Sofia, her manager, a teammate and another company see it, above six safeguards"
      }
    ]
  },
  {
    "slug": "leakscan",
    "name": "LeakScan",
    "kind": "Security scanner",
    "years": "2026",
    "role": "Owner, built alone; pre-launch",
    "tint": "#2dd4c0",
    "heading": "Security scans for AI-built apps.",
    "invented": true,
    "stage": [
      1,
      2,
      4,
      0,
      6
    ],
    "numbers": [
      {
        "value": "7",
        "label": "checks, one plain-English report"
      },
      {
        "value": "4",
        "label": "free checks that show what a stranger can see"
      }
    ],
    "story": {
      "heading": "Prove ownership before a scan starts.",
      "context": "The scanner can access an app’s code and database. Before it runs, the person requesting the scan must prove they control the domain.",
      "decision": "Domain verification comes before scanning. Optional repository and database access is read-only. Stored credentials are encrypted, can be deleted by the app’s owner, and expire after 14 days.",
      "evidence": "The checks find the issues. An optional AI pass rewrites the explanations and fix prompts.",
      "tradeoff": "Without AI, the report uses predefined explanations. Built alone and not yet launched."
    },
    "layersTitle": "The seven checks",
    "layers": [
      {
        "title": "Secrets in code",
        "stack": "Needs a repository token",
        "description": "Files and the last 300 commits of the repository, matched against known key patterns."
      },
      {
        "title": "Secrets in the live app",
        "stack": "Needs nothing",
        "description": "The home page and its first-party JavaScript."
      },
      {
        "title": "Database lints",
        "stack": "Needs a read-only role",
        "description": "Catalog queries over the owner's Postgres, covering the Supabase advisor catalog."
      },
      {
        "title": "Anonymous data probe",
        "stack": "Needs nothing",
        "description": "One select per table through the app's own public Supabase key; never a write."
      },
      {
        "title": "Passive web scan",
        "stack": "Needs nothing",
        "description": "Cookies, mixed content, public source maps, exposed .env and .git."
      },
      {
        "title": "Headers and certificate",
        "stack": "Needs nothing",
        "description": "Security headers, TLS expiry and trust, HTTP to HTTPS redirect, version disclosure."
      },
      {
        "title": "Dependencies",
        "stack": "Needs a repository token",
        "description": "Lockfiles (npm, pnpm, yarn, bun) against the OSV database."
      }
    ],
    "screens": [
      {
        "src": "/showcase/leakscan/leakscan-desktop-hero-scan.webp",
        "name": "Landing page",
        "line": "The address field and the app model with the scan passing through it",
        "alt": "The landing hero: Is your AI-built app leaking data?, the address field, and the layered app model with the scan plane passing through it"
      },
      {
        "src": "/showcase/leakscan/leakscan-desktop-report.webp",
        "name": "Full Scan report",
        "line": "Health score 48 from 7 of 7 checks, seven serious leaks to fix first",
        "alt": "The Full Scan report for an invented app: health score 48 from 7 of 7 checks, seven serious leaks to fix first, and the three critical fixes to start with"
      },
      {
        "src": "/showcase/leakscan/leakscan-desktop-report-finding.webp",
        "name": "Finding and fix prompt",
        "line": "A critical finding, an OpenAI-shaped key shipped in the browser bundle, in plain English",
        "alt": "A critical finding, an OpenAI-shaped key shipped in the browser bundle, in plain English, with the prompt to paste into the builder and the steps to do by hand"
      },
      {
        "src": "/showcase/leakscan/leakscan-desktop-report-access.webp",
        "name": "Who can reach each table",
        "line": "Visitors can read and write bookings and update gift cards, classes are public",
        "alt": "The access map for the invented database: visitors can read and write bookings and update gift cards, classes are public, profiles are own-rows only"
      },
      {
        "src": "/showcase/leakscan/leakscan-desktop-free-check.webp",
        "name": "Free check",
        "line": "Two serious leaks to fix first",
        "alt": "The free check for an invented app: two serious leaks to fix first, followed by one result row per free check in the What a stranger can see card"
      },
      {
        "src": "/showcase/leakscan/leakscan-desktop-app-scanned.webp",
        "name": "After the scan",
        "line": "The report is ready with 15 things to fix, then Fix, Rescan and Clean up",
        "alt": "The app page after the Full Scan: the report is ready with 15 things to fix, then Fix, Rescan and Clean up"
      },
      {
        "src": "/showcase/leakscan/leakscan-desktop-checks.webp",
        "name": "Seven checks",
        "line": "Seven checks, each tagged Free check or Full Scan",
        "alt": "The landing page's seven checks, each tagged Free check or Full Scan, with what it finds and how it works"
      },
      {
        "src": "/showcase/leakscan/leakscan-desktop-inside.webp",
        "name": "Inside the report",
        "line": "The health score, Start here, and one question only the app's owner can answer",
        "alt": "The landing page's report carousel: the health score, Start here, and one question only the app's owner can answer"
      },
      {
        "src": "/showcase/leakscan/leakscan-desktop-fix.webp",
        "name": "Fix prompt",
        "line": "A finding beside the fix prompt written for it",
        "alt": "The landing page's finding beside the fix prompt written for it, with Copy prompt"
      },
      {
        "src": "/showcase/leakscan/leakscan-desktop-how.webp",
        "name": "From proof to report",
        "line": "Seven steps from proving the app is yours to the report",
        "alt": "The landing page's seven steps from proving the app is yours to the report, starting with Prove it's yours"
      }
    ]
  },
  {
    "slug": "futurisma",
    "name": "Futurisma",
    "kind": "3D racing game",
    "years": "2026",
    "role": "Owner, with an AI crew",
    "tint": "#3a4f8f",
    "heading": "A 3D racing game built with an AI crew, quality kept in hand.",
    "result": "Dream Island, map 7, was built in one week, and a terrain fix took Frostline from 1,397 floating props to 0, measured by the same audit before and after.",
    "stage": [
      1,
      0,
      2,
      3
    ],
    "numbers": [
      {
        "value": "9",
        "label": "Circuits"
      },
      {
        "value": "1",
        "label": "Week to build Dream Island, Map 07"
      },
      {
        "value": "1,397",
        "to": "0",
        "label": "Floating props on Frostline, after the terrain fix"
      }
    ],
    "context": {
      "product": "Futurisma, a hover racer for the browser with 9 circuits that change while you race, and a garage.",
      "users": "Players in the browser; it is my own project.",
      "role": "Owner. I direct a crew of AI agents and make every call on taste, commits and fun.",
      "time": "2026"
    },
    "problem": {
      "title": "What went wrong",
      "items": [
        "A watchtower was planned 16 m wide with a 14 m tunnel through it, which left one metre of wall each side and looked like a table on two legs. The plan was fixed, the tower rebuilt, and a rule written down: when you describe a hole, say how much wall is left. On Frostline, 1,397 props floated above the snow until one terrain mesh replaced the flat ground."
      ]
    },
    "decisions": [
      "A crew with strict jobs: a planning Claude writes briefs a stranger could build from, a building Claude codes, Codex models in Blender, Higgsfield makes pictures and sound.",
      "Every result is checked by running it again, never by reading the report.",
      "No number is typed by hand if it can be measured: the clock strike sits at 2.05 laps of a lap timed by the autopilot."
    ],
    "differently": "Measure before writing a target. One polish target, a beacon visible from 624 m through fog, was written without measuring first and had to be withdrawn.",
    "layers": [
      {
        "title": "The game",
        "stack": "Three.js · TypeScript · Vite",
        "description": "Nine circuits that change during the race, rivals, ghosts, a garage and an autopilot demo."
      },
      {
        "title": "The art",
        "stack": "Blender · Python · Higgsfield",
        "description": "Scenery and craft from Blender build scripts and painted atlases; reference pictures and sound from Higgsfield."
      },
      {
        "title": "The crew",
        "stack": "Claude · Codex · Validators",
        "description": "A planning Claude writes briefs, a building Claude and Codex build, and every phase is checked by re-running its tests."
      }
    ],
    "engineering": [
      {
        "title": "Dream Island, by the numbers",
        "items": [
          "A 2,400 m lap of 800 points, 8 gates",
          "The lap that sets the clock: 32.579 s",
          "Draw calls at worst: 94 of 110",
          "Triangles: 157,650 of 180,000",
          "Lowest a goldfish gets to the road: 8.44 m"
        ]
      }
    ],
    "links": [
      {
        "label": "GitHub",
        "href": "https://github.com/gentritr1/futurisma"
      }
    ],
    "screens": [
      {
        "src": "/personal/shots/futurisma-frostline-1.webp",
        "name": "Frostline",
        "line": "The hover craft races a snowy mountain road at midnight, autopilot demo",
        "alt": "Futurisma on Frostline, Map 09: the hover craft races a snowy mountain road at midnight, autopilot demo"
      },
      {
        "src": "/personal/shots/futurisma-frostline-2.webp",
        "name": "Christmas square",
        "line": "Under a clock tower and the FROSTLINE / MIDNIGHT RUN arch",
        "alt": "Futurisma on Frostline: the road enters the Christmas square under a clock tower and a FROSTLINE / MIDNIGHT RUN arch, autopilot demo"
      },
      {
        "src": "/personal/shots/futurisma-frostline-3.webp",
        "name": "Frosted forest",
        "line": "A snowy curve through the frosted forest, with darker cleared tracks to follow",
        "alt": "Futurisma on Frostline: a snowy curve through the frosted forest, with darker cleared tracks to follow, autopilot demo"
      },
      {
        "src": "/personal/shots/futurisma-garage.webp",
        "name": "Garage",
        "line": "The TOTEM craft in the works bay, its ratings head to head",
        "alt": "Futurisma garage, FLEET tab: the TOTEM craft in the works bay, its ratings head to head, and five more frames to buy with race credits"
      }
    ]
  },
  {
    "slug": "incentiv",
    "name": "Incentiv",
    "kind": "Smart-wallet dashboard",
    "years": "2024",
    "role": "Frontend, UI layer",
    "tint": "#ad6036",
    "heading": "Signing in to a Web3 wallet as simply as to a normal app.",
    "result": "The portal frontend is live at portal.incentiv.io, with passkey and wallet sign-in in English and French.",
    "stage": [
      0
    ],
    "context": {
      "product": "The portal of a Web3 smart wallet, where people and businesses see balances, assets and transactions.",
      "users": "Wallet owners, signing in with a passkey or an external wallet.",
      "role": "Frontend developer, freelance: the portal UI. Teammates built the wallet and blockchain layer.",
      "time": "2024"
    },
    "problem": {
      "title": "Constraints",
      "items": [
        "Sign-in without a password: a passkey, MetaMask or WalletConnect.",
        "Dashboard pages stay private, behind sign-in.",
        "English and French."
      ]
    },
    "decisions": [
      "Next.js 14 with the App Router and RTK Query for the portal.",
      "Route middleware keeps private pages behind sign-in.",
      "A first-run tour, dashboard cards and a balance pop-up with a QR address."
    ],
    "layers": [
      {
        "title": "The interface",
        "stack": "Next.js 14 · TypeScript",
        "description": "Dashboard cards, assets and a balance popup with a QR address."
      },
      {
        "title": "The data",
        "stack": "RTK Query · next-intl",
        "description": "A typed frontend with English and French translations. The wallet and blockchain layer was built by teammates."
      },
      {
        "title": "The access",
        "stack": "Passkeys · Route middleware",
        "description": "Passkey and external-wallet sign-in, animated onboarding and protected routes."
      }
    ],
    "engineering": [
      {
        "title": "Scope",
        "items": [
          "Portal frontend only: sign-in, first-run tour, dashboard cards, asset list, QR balance pop-up",
          "Wallet and blockchain layer built by teammates"
        ]
      }
    ],
    "links": [
      {
        "label": "Website",
        "href": "https://incentiv.io/"
      },
      {
        "label": "Portal",
        "href": "https://portal.incentiv.io/"
      },
      {
        "label": "Docs",
        "href": "https://docs.incentiv.io/"
      }
    ],
    "screens": [
      {
        "src": "/showcase/incentiv/web-03.webp",
        "name": "Portal sign-in (public screen)",
        "line": "Passkey, MetaMask and WalletConnect options beside a dashboard preview",
        "alt": "Incentiv Portal sign-in: Passkey, MetaMask and WalletConnect options beside a dashboard preview"
      }
    ]
  },
  {
    "slug": "dukagjini-bookstore",
    "name": "Dukagjini Bookstore",
    "kind": "Bookstore app",
    "years": "2021–22",
    "role": "Mobile",
    "tint": "#2c5288",
    "heading": "Bringing readers back to a book they were looking at.",
    "result": "Live in the App Store and on Google Play; push notifications with deep links bring readers back to a book.",
    "stage": [
      0,
      1,
      2
    ],
    "context": {
      "product": "Dukagjini Bookstore, a publisher's shopping app for iOS and Android.",
      "users": "Readers who search the catalogue, keep favourites and buy books.",
      "role": "Mobile developer.",
      "time": "2021 to 2022"
    },
    "problem": {
      "title": "Constraints",
      "items": [
        "One codebase for both stores.",
        "Readers leave the app and need a reason, and a path, to come back to a book."
      ]
    },
    "decisions": [
      "React Native with Redux for app state and Firebase Messaging for push.",
      "Each notification opens the right screen through a deep link.",
      "An animated book-detail header, swipe-to-close modals and checkout with promo codes."
    ],
    "layers": [
      {
        "title": "The shop",
        "stack": "React Native · Redux",
        "description": "Search, top categories, books on sale and favourite lists, on iOS and Android."
      },
      {
        "title": "The order",
        "stack": "Checkout · Promo codes",
        "description": "A checkout with promo codes completes the shopping flow on both platforms."
      },
      {
        "title": "The return",
        "stack": "Firebase Messaging · Deep links",
        "description": "Push notifications open the right screen. An animated book header and swipe-to-close modals finish the details."
      }
    ],
    "engineering": [
      {
        "title": "Details",
        "items": [
          "Push deep links to the right screen",
          "Animated book-detail header",
          "Swipe-to-close modals"
        ]
      }
    ],
    "links": [
      {
        "label": "App Store",
        "href": "https://apps.apple.com/us/app/dukagjini-bookstore/id1587352342"
      },
      {
        "label": "Google Play",
        "href": "https://play.google.com/store/apps/details?id=com.zs.dukagjinibooks"
      }
    ],
    "screens": [
      {
        "src": "/mobile/bookstore-1.webp",
        "name": "Home",
        "line": "Book search, top categories and books on sale",
        "alt": "Dukagjini Bookstore store screenshot: home with book search, top categories and books on sale"
      },
      {
        "src": "/mobile/bookstore-2.webp",
        "name": "Foreign books",
        "line": "Ratings, prices and favourites",
        "alt": "Dukagjini Bookstore store screenshot: foreign books list with ratings, prices and favourites"
      },
      {
        "src": "/mobile/bookstore-3.webp",
        "name": "Favourites",
        "line": "Favourite lists and book categories",
        "alt": "Dukagjini Bookstore store screenshot: sheet with favourite lists and book categories"
      }
    ]
  }
]
