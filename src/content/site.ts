export const site = {
  name: 'Gentrit Rashiti',
  title: 'Gentrit Rashiti — Software Engineer',
  description:
    'Software engineer with 5+ years shipping web and mobile products. Healthcare platforms, Laravel APIs, realtime servers and maintained mobile apps. Based in Kosovo, open to hybrid or remote work.',
  image: '/og-image.jpg',
  imageAlt:
    'Gentrit Rashiti, Software Engineer. Web and mobile products, from interface to backend. A real care-platform calendar with invented data.',
  email: 'gentrit.rashiti2@gmail.com',
  cv: '/Gentrit-Rashiti-CV.pdf',
  github: 'https://github.com/gentritr1',
  linkedin: 'https://www.linkedin.com/in/gentrit-rashiti-885662199',
}

/** The owner's own account (CONTENT.md). First person here only; everything else on the site is neutral. */
export const about = [
  'I’m a software engineer with a background in frontend and mobile. I’ve stayed with products through store releases, framework upgrades and the fixes that come after launch.',
  'Since 2026, my work also includes Laravel APIs, database reports and permissions. My own projects extend that into realtime Node.js servers and AI features.',
  'I onboard developers to the care-platform rewrite. We discuss existing behavior, bugs and how to move one slice at a time. I also guide how we choose and coordinate AI agents within the team’s rules and checks.',
  'New tools keep me learning. The work still needs clear decisions, tests I can trust and a person accountable for the result.',
]

/** One step of a rule: what the visitor is told, and what the button does next. */
interface Step { say: string; act: string }
/**
 * Three rules the servers and checks really enforce (CONTENT.md §2, §11). Each is refused first, then accepted once the
 * rule is met, so the visitor meets the rule instead of reading about it.
 */
export interface Rule {
  id: 'tondo' | 'leakscan' | 'care'
  title: string
  text: string
  link: { label: string; href: string }
  steps: [rest: Step, refused: Step, accepted: Step]
  checks?: string[]
}
export const rules: Rule[] = [
  {
    id: 'tondo',
    title: 'The server checks every move.',
    text: 'Players choose a move. A Node.js server checks it against the game rules and sends the updated state to each player over WebSockets. Tondo stores saved crews in PostgreSQL.',
    link: { label: 'Tondo’s code', href: 'https://github.com/gentritr1/tondo' },
    steps: [
      { say: 'It is not your turn.', act: 'Play anyway' },
      { say: 'Refused. The card goes back.', act: 'Play on your turn' },
      { say: 'Accepted. Every player sees it.', act: 'Start over' },
    ],
  },
  {
    id: 'leakscan',
    title: 'Check ownership before scanning an app.',
    text: 'The flow covers payment, proof of domain ownership, scans and rescans. Stored credentials are encrypted and expire after 14 days. The app’s owner can delete them at any time.',
    link: { label: 'Read the LeakScan case', href: '/leakscan' },
    steps: [
      { say: 'Nobody has proved this domain.', act: 'Scan it anyway' },
      { say: 'Refused. Prove the domain first.', act: 'Prove it, then scan' },
      { say: 'Seven checks, one report.', act: 'Start over' },
    ],
    checks: ['Secrets in code', 'Secrets in the live app', 'Database lints', 'Anonymous data probe', 'Passive web scan', 'Headers and certificate', 'Dependencies'],
  },
  {
    id: 'care',
    title: 'Checked before it changes.',
    text: 'The care-platform rewrite is a team effort, in progress. The team wrote the rules and the checks, and also tests the checks themselves to make sure they catch failures. AI agents build inside them. When a check fails, the agents revise the change.',
    link: { label: 'Read the care platform case', href: '/care-platform' },
    steps: [
      { say: 'A new screen is ready to merge.', act: 'Merge it now' },
      { say: 'Refused. The plan was out of date.', act: 'Fix the plan, run again' },
      { say: 'Merged, after a person approved.', act: 'Start over' },
    ],
    checks: ['Test on the old app', 'Same test on the new app', 'Route rules', 'A person approves'],
  },
]

/** Measured results, drawn to scale. */
export const results: { name: string; bars: { label: string; before: number; after: number; unit?: string }[]; note: string; source: string }[] = [
  { name: 'Care platform billing report', bars: [{ label: 'Database queries in one report', before: 16, after: 2 }], note: 'The report no longer times out.', source: 'The care platform API, from its commit history' },
  { name: 'Design System v2', bars: [{ label: 'JavaScript for an app that imports only Button', before: 186949, after: 6386, unit: 'bytes' }], note: '96.6% less, from per-component builds.', source: 'Design System v2, measured in its release pipeline' },
  { name: 'Snaxx Tech studio site', bars: [{ label: 'Images', before: 972, after: 337, unit: 'KB' }, { label: 'Deploy size', before: 28, after: 9.5, unit: 'MB' }], note: 'Both about a third of what they were.', source: 'The Snaxx Tech site, from its project record' },
  { name: 'The fonts on this site', bars: [{ label: 'Font bytes each page downloads', before: 103328, after: 47284, unit: 'bytes' }], note: '54.2% less, from fonts cut to the characters this site uses. The text renders the same, checked pixel by pixel.', source: 'This site’s production build, measured in Chrome' },
]

/** CONTENT.md §1. */
export const capabilities: [string, string][] = [
  ['Rewrites & migrations', 'Move a live app to a new framework in stages, checking that existing behavior still works.'],
  ['Mobile apps', 'iOS and Android, from the first build to store releases and major upgrades.'],
  ['Multi-tenant platforms', 'Separate data, roles and permissions for each organization.'],
  ['Streaming & media', 'Live streams, realtime chat, video on demand, PDF and EPUB reading.'],
  ['Payments', 'Web and in-app subscriptions, gifts and promo codes.'],
  ['AI features', 'Document chat, image generation and AI-assisted testing.'],
  ['Full stack', 'APIs, databases, background jobs and performance work.'],
  ['Team delivery', 'Onboard developers, discuss existing behavior and guide a shared rewrite process.'],
]

/** CONTENT.md §8. */
export const skills: [string, string][] = [
  ['Frontend', 'React, Next.js, Vue, Nuxt, TypeScript, Tailwind CSS, Bootstrap'],
  ['State & data fetching', 'Redux / Redux Toolkit, Zustand, Pinia, Vuex, TanStack Query'],
  ['Mobile', 'React Native, iOS, Android'],
  ['Backend', 'Node.js, Laravel / PHP, MySQL, PostgreSQL, MongoDB, Redis'],
  ['Quality & validation', 'Zod, Playwright, Vitest, Pest, CI/CD'],
  ['Services', 'Stripe, Firebase, AWS IVS, Twilio, Pusher'],
  ['Localization', 'Multiple languages, including right-to-left Arabic'],
]
