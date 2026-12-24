// Captures of the key pages: node tests/shots.mjs <project folder> <out folder> [--full] [--dark|--light] [--sizes 1440x900,390x844] [--paths /,/care-platform]
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { serve } from './serve.mjs'

const args = process.argv.slice(2)
const flag = (name, or) => { const i = args.indexOf(`--${name}`); return i < 0 ? or : args[i + 1] }
const [dir, out] = args
const full = args.includes('--full')
const paths = flag('paths', '/,/care-platform,/read-to-feed,/offday').split(',')
const sizes = flag('sizes', '1440x900,390x844').split(',').map((s) => s.split('x').map(Number))
mkdirSync(out, { recursive: true })
const site = await serve(join(dir, 'dist'), { config: join(dir, 'vercel.json') })
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu'] })
await Promise.all(sizes.flatMap(([width, height]) => paths.map(async (path) => {
  const phone = width < 700
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: phone ? 2 : 1, isMobile: phone, hasTouch: phone, colorScheme: args.includes('--light') ? 'light' : 'dark' })
  const page = await context.newPage()
  await page.goto(site.url + path, { waitUntil: 'networkidle' })
  await page.waitForTimeout(2500)
  const name = `${path === '/' ? 'home' : path.slice(1).replaceAll('/', '-')}-${width}`
  await page.screenshot({ path: join(out, `${name}.png`) })
  if (full) {
    await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 160)) } scrollTo({ top: 0, behavior: 'instant' }) })
    await page.waitForTimeout(900)
    // Resizing for a tall capture restarts colour transitions; freeze them so none is caught halfway.
    await page.addStyleTag({ content: '*{transition:none!important}' })
    // Chrome repeats the picture past its texture limit (16,384 px), so a long page is taken in slices.
    const tall = await page.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0, i = 0; y < tall; y += 4000, i++) await page.screenshot({ path: join(out, `${name}-full-${i}.png`), fullPage: true, clip: { x: 0, y, width, height: Math.min(4000, tall - y) } })
  }
  await context.close()
})))
await browser.close(); site.close()
