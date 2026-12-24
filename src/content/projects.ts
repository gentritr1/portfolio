import type { Link } from './cases'

export interface Project {
  name: string
  years?: string
  role: string
  line: string
  /** The slug of its case page, when it has one. */
  case?: string
  link?: Link
}

/** Every project so far, under the areas the owner named (CONTENT.md). */
export const areas: { name: string; years: string; projects: Project[] }[] = [
  {
    "name": "Healthcare",
    "years": "2023–26",
    "projects": [
      {
        "case": "care-platform",
        "name": "Care-management platform",
        "years": "2023–26",
        "role": "Web and mobile; since 2026 also the server",
        "line": "Remote patient care: a Vue app since 2023, now being rebuilt in React with parity tests"
      },
      {
        "name": "Care-management API",
        "years": "2026",
        "role": "Server",
        "line": "Laravel API for enrollment drafts, a lab catalog, multi-tenant security and fast reports"
      },
      {
        "case": "design-system-react",
        "name": "Design System v2",
        "years": "2026",
        "role": "Design system",
        "line": "41 components, 868 design values and 22 releases in 60 days"
      },
      {
        "name": "Design system, Vue",
        "years": "2026",
        "role": "Design system",
        "line": "Design tokens from Figma, codemods, visual regression tests and a health dashboard"
      },
      {
        "name": "Design dashboard (prototype)",
        "years": "2026",
        "role": "Frontend",
        "line": "Call-activity screen on the design system with demo data, as a design reference"
      }
    ]
  },
  {
    "name": "Streaming",
    "years": "2023–26",
    "projects": [
      {
        "case": "bayyinah-tv",
        "name": "Bayyinah TV",
        "years": "2023–26",
        "role": "Frontend, core team",
        "line": "Full Nuxt 3 rebuild: live streams, HLS player, subscriptions, gifting, English/Arabic"
      },
      {
        "name": "Bayyinah institute website",
        "years": "2024–25",
        "role": "Frontend",
        "line": "One-page Next.js site: mission, support, research funding, impact and FAQ",
        "link": {
          "label": "Website",
          "href": "https://bayyinah.org/"
        }
      }
    ]
  },
  {
    "name": "Mobile apps",
    "years": "2021–26",
    "projects": [
      {
        "case": "read-to-feed",
        "name": "Read to Feed",
        "years": "2022–25",
        "role": "Mobile, iOS and Android",
        "line": "PDF/EPUB reader, barcode scanning, gamification, about 14 releases, RN 0.63 to 0.81"
      },
      {
        "case": "viva-fresh",
        "name": "Viva Fresh",
        "years": "2023",
        "role": "Mobile",
        "line": "Online grocery orders with delivery slots, loyalty, wishlist and address search on a map"
      },
      {
        "case": "dukagjini-bookstore",
        "name": "Dukagjini Bookstore",
        "years": "2021–22",
        "role": "Mobile",
        "line": "Book shopping with push deep links, animated details and checkout; iOS and Android"
      },
      {
        "name": "Chatbot runtime library",
        "years": "2022–25",
        "role": "Mobile",
        "line": "Plays scripted chat conversations: message queue, typing delays, media, duplicate guards"
      },
      {
        "name": "Chatbot runtime, web port",
        "years": "2025",
        "role": "Frontend",
        "line": "TypeScript web version of the chatbot runtime, with an example app"
      },
      {
        "name": "EPUB reader prototype",
        "years": "2022",
        "role": "Mobile",
        "line": "Downloads, renders and resizes an EPUB; the start of the reading app's reader"
      },
      {
        "name": "Sadaqah app for Islamic Relief USA",
        "years": "2021–22",
        "role": "Mobile",
        "line": "Donations and subscriptions with Stripe, badges, guided tasks and video"
      },
      {
        "name": "CivicLee",
        "years": "2022–24",
        "role": "Mobile",
        "line": "A coaching app: weekly tasks, worksheets, articles, podcasts, video and a coach",
        "link": {
          "label": "App Store",
          "href": "https://apps.apple.com/us/app/civiclee/id1496597338"
        }
      },
      {
        "name": "Coaching app",
        "years": "2022–23",
        "role": "Mobile",
        "line": "Organization sign-in, a daily calendar strip, reactions, and dev, staging and release builds"
      },
      {
        "name": "Fuel-station loyalty app",
        "years": "2026",
        "role": "Mobile",
        "line": "Loyalty app upkeep: arm64 simulator support, legacy architecture, shadow fixes"
      }
    ]
  },
  {
    "name": "Web3",
    "years": "2024",
    "projects": [
      {
        "case": "incentiv",
        "name": "Incentiv",
        "years": "2024",
        "role": "Frontend, UI layer",
        "line": "Wallet dashboard with passkey sign-in, balance and QR, onboarding, EN/FR"
      }
    ]
  },
  {
    "name": "Web apps & AI",
    "years": "2025–26",
    "projects": [
      {
        "name": "Member portal, web",
        "years": "2025",
        "role": "Frontend",
        "line": "Member portal foundation: protected routes, external sign-in, app shell and layout"
      },
      {
        "name": "Smart business dashboard with AI",
        "role": "Frontend, FastAPI",
        "line": "Business dashboard with AI headshot generation and a PDF-to-chat assistant"
      },
      {
        "case": "leakscan",
        "name": "LeakScan",
        "years": "2026",
        "role": "Owner, built alone; pre-launch",
        "line": "Security scans for AI-built apps: seven checks, one plain-English report"
      }
    ]
  },
  {
    "name": "Games & personal",
    "years": "2022–26",
    "projects": [
      {
        "name": "OFFBEAT",
        "years": "2026",
        "role": "Owner",
        "line": "Fictional speaker concept: 3D model, exploded view, working drum-machine studio",
        "link": {
          "label": "GitHub",
          "href": "https://github.com/gentritr1/offbeat"
        }
      },
      {
        "name": "FORM",
        "years": "2026",
        "role": "Owner",
        "line": "Fictional sculpture exhibition: three mathematical forms, live materials, word-cast sculptures",
        "link": {
          "label": "GitHub",
          "href": "https://github.com/gentritr1/form"
        }
      },
      {
        "name": "Snaxx Tech",
        "years": "2026",
        "role": "Owner",
        "line": "Animated illustration, cinemagraph loop and strict CSP; images 972 KB to 337 KB",
        "link": {
          "label": "Website",
          "href": "https://www.snaxxtech.com/"
        }
      },
      {
        "case": "offday",
        "name": "Offday",
        "years": "2026",
        "role": "Built with one other developer",
        "line": "Time off for teams: approvals, shared calendar, shift cover, best-dates planner, AI assistant"
      },
      {
        "name": "Geo Guesser World 3D",
        "years": "2026",
        "role": "Mobile, co-built",
        "line": "Street-view guessing game, published on Google Play",
        "link": {
          "label": "Google Play",
          "href": "https://play.google.com/store/apps/details?id=com.snaxxtech.geoguesser"
        }
      },
      {
        "name": "Arrows",
        "years": "2026",
        "role": "Mobile, co-built",
        "line": "Logic puzzle; dense boards drawn by a native view, not hundreds of SVG shapes",
        "link": {
          "label": "Google Play",
          "href": "https://play.google.com/store/apps/details?id=com.danteb.arrows"
        }
      },
      {
        "name": "FJALË",
        "years": "2026",
        "role": "Owner",
        "line": "Daily Albanian word game, 21k-word dictionary, archive, offline play; live on the web",
        "link": {
          "label": "Website",
          "href": "https://xn--fjal-opa.com/"
        }
      },
      {
        "name": "Tondo",
        "years": "2026",
        "role": "Owner",
        "line": "Pizza card game for 2–4 players around a round table, server-authoritative with bots and saved crews; live",
        "link": {
          "label": "Website",
          "href": "https://tondo.onrender.com/"
        }
      },
      {
        "name": "Za!",
        "years": "2026",
        "role": "Owner",
        "line": "Multiplayer pizza card game for 2–8 players, server-authoritative with bots; live",
        "link": {
          "label": "Website",
          "href": "https://za-game.vercel.app/"
        }
      },
      {
        "name": "Morse Trainer",
        "years": "2026",
        "role": "Owner",
        "line": "Morse-code learning game with spaced repetition and Farnsworth timing; live",
        "link": {
          "label": "Website",
          "href": "https://morse-code-amber.vercel.app/"
        }
      },
      {
        "case": "futurisma",
        "name": "Futurisma",
        "years": "2026",
        "role": "Owner, with an AI crew",
        "line": "Hover racer with nine circuits and a garage, built with an AI crew"
      },
      {
        "name": "Secret Dictator",
        "years": "2026",
        "role": "Owner",
        "line": "Single-player social-deduction game against AI opponents in a 3D town"
      },
      {
        "name": "Open-source forks",
        "years": "2022",
        "role": "Maintainer",
        "line": "Forks of epubjs-react-native and react-native-pdf, used in a production reading app",
        "link": {
          "label": "GitHub",
          "href": "https://github.com/gentritr1"
        }
      }
    ]
  }
]
