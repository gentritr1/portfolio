// Regression and stress tests against the built site, served the way Vercel serves it. `npm test` after `npm run build`.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'
import { after, before, describe, it } from 'node:test'
import { chromium } from 'playwright-core'
import { serve } from './serve.mjs'

const DIST = process.env.DIST ?? 'dist'
const before_ = JSON.parse(readFileSync('tests/fixtures/before.json', 'utf8'))
const slugs = Object.keys(before_).filter((k) => k !== 'home')
const paths = ['/', ...slugs.map((s) => `/${s}`)]
const DESKTOP = { viewport: { width: 1440, height: 900 } }
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }

let site, browser
before(async () => { [site, browser] = await Promise.all([serve(DIST, { config: 'vercel.json' }), chromium.launch({ channel: 'chrome' })]) })
after(async () => { await browser?.close(); site?.close() })

/** A page that remembers everything that went wrong on it; `quiet` closes it and fails if anything did. */
async function open(path, options = DESKTOP, prepare) {
  const context = await browser.newContext(options)
  const page = await context.newPage()
  page.setDefaultTimeout(20000)
  const wrong = []
  page.on('pageerror', (e) => wrong.push(`error: ${e.message}`))
  page.on('console', (m) => m.type() === 'error' && wrong.push(`console: ${m.text()}`))
  page.on('response', (r) => r.status() >= 400 && wrong.push(`${r.status()} ${r.url()}`))
  await prepare?.(page, context)
  await page.goto(site.url + path, { waitUntil: 'load' })
  return Object.assign(page, { wrong, quiet: async () => { await context.close(); assert.deepEqual(wrong, []) } })
}
const idle = (page) => page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect.getComputedTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))))
const until = (page, fn, arg) => page.waitForFunction(fn, arg, { timeout: 15000 })

describe('site', { concurrency: 4 }, () => {
  describe('content', () => {
    const plain = (s) => s.replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[−–—]/g, '-').replace(/[\s·•,.]+/g, '').toLowerCase()
    const file = (k) => readFileSync(`${DIST}/${k === 'home' ? 'index' : k}.html`, 'utf8')
    const decode = (s) => s.replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    const body = (k) => file(k).replace(/^[\s\S]*<body/, '').replace(/<(style|script)[\s\S]*?<\/\1>/g, '')
    const words = (k) => plain(decode(body(k).replace(/<[^>]+>/g, '') + [...body(k).matchAll(/(?:alt|aria-label|data-steps|data-screens)="([^"]*)"/g)].map((m) => m[1]).join(' ')))

    // What the rebuild dropped on purpose: labels that only named the layout, controls that no longer exist, headings reworded,
    // and two wrong counts. Everything else a visitor could read on the old case pages must still be there.
    const DROPPED = new Set(['All work', 'Users', 'My role', 'How the decision was made', 'The decision that worked', 'The decision', 'The evidence', 'The limits', 'The three layers', 'Engineering details', "What I'd do differently", 'At full size · pinch or scroll to look around',
      '805 tokens in three tiers generate CSS, TypeScript and a Figma bundle. 36 components ship as a typed, versioned package.'].map(plain))
    for (const slug of slugs)
      it(`${slug} keeps every fact the old page had`, () => {
        const now = words(slug), site_ = plain(paths.map((p) => words(p === '/' ? 'home' : p.slice(1))).join(''))
        const lost = before_[slug].text.filter((t) => {
          const x = plain(t)
          if (!x || DROPPED.has(x) || now.includes(x)) return false
          const [name, kind, years] = t.split(' · ')
          if (years && now.includes(plain(name)) && now.includes(plain(kind)) && now.includes(plain(years))) return false // the one-line summary, reordered
          return !site_.includes(x) // the next and previous cases changed with the order
        })
        assert.deepEqual(lost, slug === 'viva-fresh' ? ['Home, iPhone'] : [])
      })

    it('keeps every outside link', () => {
      const now = new Set(paths.flatMap((p) => [...body(p === '/' ? 'home' : p.slice(1)).matchAll(/href="([^"]*)"/g)].map((m) => decode(m[1]))))
      const old = Object.values(before_).flatMap((p) => p.links).filter((l) => /^(https?|mailto):/.test(l))
      assert.ok(old.length > 40, 'the fixture has links')
      assert.deepEqual([...new Set(old)].filter((l) => !now.has(l)), [])
    })
    it('names every page differently', () => {
      const titles = paths.map((p) => file(p === '/' ? 'home' : p.slice(1)).match(/<title>(.*?)<\/title>/)[1])
      assert.equal(new Set(titles).size, paths.length)
    })
    it('uses only characters the font file has', () => {
      const range = readFileSync('src/styles/site.css', 'utf8').match(/unicode-range: ([^;}]+)/)[1]
      const has = [...range.matchAll(/U\+([0-9A-F]+)(?:-([0-9A-F]+))?/g)].map((m) => [parseInt(m[1], 16), parseInt(m[2] ?? m[1], 16)])
      const all = decode(paths.map((p) => body(p === '/' ? 'home' : p.slice(1))).join('')) + readFileSync('src/client/reader.ts', 'utf8')
      const outside = [...new Set(all)].filter((c) => c > '~' && !has.some(([a, b]) => c.codePointAt(0) >= a && c.codePointAt(0) <= b))
      assert.deepEqual(outside, ['≈']) // Archivo has no such sign; Arial draws it
    })
  })

  describe('hosting', () => {
    const get = (path, init) => fetch(site.url + path, { redirect: 'manual', ...init })
    it('answers every address the pages point at', async () => {
      const seen = new Map()
      for (const p of paths) {
        const html = await (await get(p)).text()
        for (const [, list] of html.matchAll(/(?:href|src|srcSet|srcset)="([^"]*)"/g))
          for (const ref of list.split(', ').map((x) => x.split(' ')[0]).filter((x) => /^[/#]/.test(x))) {
            const [path, hash] = ref.split('#')
            if (!seen.has(path || p)) seen.set(path || p, get(path || p).then(async (r) => ({ status: r.status, text: hash || !path ? await r.text() : '' })))
            const r = await seen.get(path || p)
            assert.equal(r.status, 200, `${ref} on ${p}`)
            if (hash) assert.match(path ? await (await get(path)).text() : html, new RegExp(`id="${hash}"`), `${ref} on ${p}`)
          }
      }
      assert.ok(seen.size > 100, `checked ${seen.size}`)
    })
    it('sends old addresses to the new ones, and unknown ones to a real 404', async () => {
      const { redirects } = JSON.parse(readFileSync('vercel.json', 'utf8'))
      assert.ok(redirects.length > 0)
      const moved = await get('/work/leakscan')
      assert.equal(moved.status, 308)
      assert.equal(moved.headers.get('location'), '/leakscan')
      for (const path of ['/nope', '/assets/gone.js', '/showcase/gone.webp', '/care-platform/x']) assert.equal((await get(path)).status, 404, path)
      assert.match(await (await get('/nope')).text(), /This page is no longer here/)
    })
    it('gives every kind of file its caching rule', async () => {
      const rule = async (path) => (await get(path)).headers.get('cache-control')
      const script = readdirSync(`${DIST}/assets`)[0]
      assert.match(await rule(`/assets/${script}`), /max-age=31536000, immutable/)
      for (const path of ['/fonts/Archivo.woff2', '/mobile/reading-1-app.webp', '/showcase/incentiv/web-03-1600.webp', '/personal/shots/futurisma-garage-1080.webp']) assert.match(await rule(path), /max-age=86400/, path)
      assert.equal(await rule('/'), null) // Vercel's own default for HTML: revalidate
    })
    it('publishes nothing that no page uses', () => { execFileSync('node', ['scripts/unused.mjs']) })
    it('stays inside its weight budget', async () => {
      const size = async (path) => Number((await get(path, { headers: { 'accept-encoding': 'br' } })).headers.get('content-length'))
      for (const p of paths) assert.ok((await size(p)) < 16_000, `${p}: ${await size(p)} bytes`)
      const [main, reader] = ['main', 'reader'].map((n) => readdirSync(`${DIST}/assets`).find((f) => f.startsWith(n)))
      assert.ok((await size(`/assets/${main}`)) < 3_500)
      assert.ok((await size(`/assets/${reader}`)) < 4_500)
      assert.equal(await size('/fonts/Archivo.woff2'), 47_284) // the number the results section states
    })
  })

  describe('layout', () => {
    // One page, resized: every width in steps of 40 px, so a break between two chosen sizes cannot hide.
    const sweep = async (path, options, sizes) => {
      const page = await open(path, options)
      const faults = []
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height })
        faults.push(...(await page.evaluate(() => {
          const out = [], at = `${innerWidth}x${innerHeight}`
          if (document.documentElement.scrollWidth > innerWidth) out.push(`${at}: sideways scroll by ${document.documentElement.scrollWidth - innerWidth}`)
          for (const el of document.querySelectorAll('h1, h2, h3, p, li, a, dt, dd, button, summary, .name, .kind, .what, .tail')) {
            if (!el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || el.closest('.sr, .skip, pre, .reel')) continue
            const box = el.getBoundingClientRect()
            if (!box.width || !el.textContent.trim()) continue
            if (parseFloat(getComputedStyle(el).fontSize) < 16) out.push(`${at}: ${el.className || el.tagName} under 16px`)
            if (box.right > innerWidth + 1 || box.left < -1) out.push(`${at}: "${el.textContent.slice(0, 30)}" leaves the window`)
            if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow !== 'visible') out.push(`${at}: "${el.textContent.slice(0, 30)}" is cut`)
          }
          const stage = document.querySelector('.on .shot')
          if (stage && getComputedStyle(stage).position === 'absolute') {
            const s = stage.getBoundingClientRect(), last = document.querySelector('.case:last-child a').getBoundingClientRect(), claim = document.querySelector('.claim').getBoundingClientRect(), first = document.querySelector('.case a').getBoundingClientRect()
            if (last.right > s.left) out.push(`${at}: list under the stage by ${last.right - s.left}`)
            if (first.top < claim.bottom) out.push(`${at}: claim over the list by ${claim.bottom - first.top}`)
            if (innerHeight >= 660 && last.bottom > innerHeight) out.push(`${at}: list below the fold by ${last.bottom - innerHeight}`)
            for (const row of document.querySelectorAll('.case')) { const a = row.querySelector('.name').getBoundingClientRect(), b = row.querySelector('.kind').getBoundingClientRect(); if (a.right > b.left - 4) out.push(`${at}: "${row.querySelector('.name').textContent}" touches its description`) }
          }
          return out
        })))
      }
      await page.quiet()
      assert.deepEqual(faults, [])
    }
    const range = (from, to, step, height) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => [from + i * step, height])
    it('home holds from 320 to 2560 px', () => sweep('/', DESKTOP, range(320, 2560, 40, 900)))
    it('home holds in short and tall windows', () => sweep('/', DESKTOP, [600, 633, 660, 700, 720, 768, 800, 1000, 1200, 1440].flatMap((h) => [1088, 1280, 1366, 1920].map((w) => [w, h]))))
    it('home holds on touch screens', () => sweep('/', PHONE, range(320, 1240, 40, 844)))
    for (const slug of ['care-platform', 'read-to-feed', 'offday']) it(`${slug} holds from 320 to 2560 px`, () => sweep(`/${slug}`, DESKTOP, range(320, 2560, 80, 900)))

    for (const [name, options] of [['desktop', DESKTOP], ['phone', PHONE]])
      it(`every page loads clean and without shifting on a ${name}`, async () => {
        for (const path of paths) {
          // Screens arrive late, as they do on a real network, so one without room kept for it shows.
          const page = await open(path, options, (p) => p.route(/\.webp$/, async (r) => { await new Promise((done) => setTimeout(done, 250)); await r.continue().catch(() => {}) }))
          await page.evaluate(async () => {
            window.shift = 0
            new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.shift += e.value })).observe({ type: 'layout-shift', buffered: true })
            for (let y = 0; y < document.body.scrollHeight; y += 1200) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 40)) }
          })
          await page.waitForLoadState('networkidle')
          assert.ok((await page.evaluate(() => window.shift)) < 0.02, `${path} shifts by ${await page.evaluate(() => window.shift)}`)
          assert.equal(await page.locator('h1').count(), 1, path)
          await page.quiet()
        }
      })
  })

  describe('reading', () => {
    it('has enough contrast everywhere, light and dark', async () => {
      const low = []
      let checked = 0
      for (const colorScheme of ['light', 'dark'])
        for (const path of ['/', '/offday', '/leakscan', '/read-to-feed']) {
          const page = await open(path, { ...PHONE, colorScheme })
          const r = await page.evaluate(() => {
            const px = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
            const rgb = (c, under) => { px.fillStyle = `rgb(${under})`; px.fillRect(0, 0, 1, 1); px.fillStyle = c; px.fillRect(0, 0, 1, 1); return [...px.getImageData(0, 0, 1, 1).data].slice(0, 3) }
            const lum = (c) => c.map((v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0)
            const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05) }
            const known = ratio([118, 118, 118], [255, 255, 255])
            const out = [], walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
            let n = 0
            while (walk.nextNode()) {
              const el = walk.currentNode.parentElement
              if (!walk.currentNode.textContent.trim() || !el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || el.closest('.sr, script, style, :disabled, [aria-disabled=true]')) continue
              const chain = []; for (let e = el; e; e = e.parentElement) chain.unshift(getComputedStyle(e).backgroundColor)
              const back = chain.reduce((under, c) => rgb(c, under), [255, 255, 255])
              const got = ratio(rgb(getComputedStyle(el).color, back), back); n++
              if (got < 4.5) out.push(`${got.toFixed(2)} "${walk.currentNode.textContent.trim().slice(0, 40)}"`)
            }
            return { known, out, n }
          })
          assert.equal(r.known.toFixed(2), '4.54') // WCAG's own reference pair
          checked += r.n
          low.push(...r.out.map((x) => `${colorScheme} ${path}: ${x}`))
          await page.quiet()
        }
      assert.ok(checked > 600, `checked ${checked} pieces of text`)
      assert.deepEqual(low, [])
    })
    it('works without JavaScript', async () => {
      const page = await open('/', { ...DESKTOP, javaScriptEnabled: false })
      assert.equal(await page.locator('.case > a:visible').count(), 10)
      assert.equal(await page.locator('.act:visible, .copy:visible').count(), 0, 'no button that cannot work')
      await page.locator('.case > a').nth(6).click()
      await page.waitForURL('**/leakscan')
      assert.equal(await page.locator('.reel li').count(), 10)
      assert.equal(await page.locator('.steps:visible').count(), 0)
      await page.quiet()
    })
    it('stays readable when the images and the font never arrive', async () => {
      const page = await open('/', PHONE, (p) => p.route(/\.(webp|woff2)$/, (r) => r.abort()))
      assert.ok(await page.getByText('Care-management platform').first().isVisible())
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
      page.wrong.length = 0 // the blocked files
      await page.quiet()
    })
    it('keeps still for people who ask for less motion', async () => {
      const page = await open('/', { ...DESKTOP, reducedMotion: 'reduce' })
      await page.hover('.case:nth-child(3) .name')
      await page.locator('.act').first().click()
      const moving = await page.evaluate(() => document.getAnimations().filter((a) => ['transform', 'translate', 'scale', 'clip-path'].includes(a.transitionProperty) || a.animationName).map((a) => a.transitionProperty ?? a.animationName))
      assert.deepEqual(moving, [])
      await page.quiet()
    })
  })

  describe('the stage', () => {
    const shown = (page) => page.evaluate(() => {
      const on = document.querySelectorAll('.case.on'), shot = on[0].querySelector('.shot'), img = shot.querySelector('img')
      return { count: on.length, name: on[0].querySelector('.name').textContent, caption: shot.querySelector('.what').textContent, alt: img.alt, at: [...shot.querySelectorAll('.seg i')].findIndex((i) => i.className === 'at'), visible: [...document.querySelectorAll('.shot')].filter((s) => getComputedStyle(s).visibility === 'visible' && getComputedStyle(s).opacity !== '0').length }
    })
    it('shows the product under the pointer, and scrubs its screens', async () => {
      const page = await open('/')
      await page.mouse.move(5, 5)
      for (const i of [3, 1, 8]) {
        await page.hover(`.case:nth-child(${i}) .name`)
        await until(page, (n) => document.querySelector('.case.on') === document.querySelector(`.case:nth-child(${n})`), i)
      }
      await page.hover('.case:nth-child(1) .name')
      const box = await page.locator('.on .shot').boundingBox()
      for (const [part, screen] of [[0.9, 3], [0.6, 2], [0.1, 0]]) {
        await page.mouse.move(box.x + box.width * part, box.y + 300)
        await until(page, (n) => document.querySelectorAll('.on .seg i')[n].className === 'at', screen)
        const s = await shown(page)
        assert.equal(s.alt, s.caption)
        assert.equal(s.name, 'Care-management platform')
      }
      await page.quiet()
    })
    it('lets the pointer cross other rows on its way to the stage', async () => {
      const page = await open('/')
      await page.hover('.case:nth-child(2) .name')
      const from = await page.locator('.case:nth-child(2) .kind').boundingBox()
      // Sent inside the page, all at once: on a busy machine real moves arrive further apart than the pause being tested.
      const crossed = await page.evaluate(([x, y]) => {
        const rows = new Set()
        for (let i = 0; i <= 10; i++) {
          const clientX = x + i * 14, clientY = y + i * 13, under = document.elementFromPoint(clientX, clientY)
          rows.add(under.closest('.case'))
          under.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse', clientX, clientY, movementX: 14, movementY: 13 }))
        }
        return rows.size
      }, [from.x + from.width - 60, from.y + 8])
      assert.ok(crossed > 2, `crossed ${crossed} rows`)
      assert.equal((await shown(page)).name, 'Bayyinah TV')
      await page.quiet()
    })
    it('follows the keyboard, and arrows step the screens at once', async () => {
      const page = await open('/')
      await page.locator('.case > a').first().focus()
      await page.keyboard.press('Tab')
      assert.equal((await shown(page)).name, 'Bayyinah TV')
      await page.keyboard.press('ArrowRight')
      await until(page, () => document.querySelectorAll('.on .seg i')[1].className === 'at')
      for (let i = 0; i < 20; i++) await page.keyboard.press('ArrowRight')
      await until(page, () => document.querySelector('.on .seg i:last-child').className === 'at')
      for (let i = 0; i < 20; i++) await page.keyboard.press('ArrowLeft')
      await until(page, () => document.querySelector('.on .seg i').className === 'at')
      await page.keyboard.press('Enter')
      await page.waitForURL('**/bayyinah-tv')
      await page.quiet()
    })
    it('survives a storm of pointer moves', async () => {
      const page = await open('/')
      let seed = 7
      const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
      for (let i = 0; i < 250; i++) await page.mouse.move(20 + random() * 1390, 380 + random() * 480)
      await page.mouse.move(900, 500)
      await page.waitForTimeout(300)
      await idle(page)
      const s = await shown(page)
      assert.equal(s.count, 1)
      assert.equal(s.visible, 1)
      assert.equal(s.alt, s.caption)
      await page.quiet()
    })
    it('shows the screen asked for last, even when an earlier one arrives after it', async () => {
      const page = await open('/', DESKTOP, (p) => p.route(/overview-\d+\.webp/, async (r) => { await new Promise((done) => setTimeout(done, 700)); await r.continue().catch(() => {}) }))
      const box = await page.locator('.on .shot').boundingBox()
      const late = page.waitForResponse(/overview-/)
      await page.mouse.move(box.x + box.width * 0.35, box.y + 300) // the slow one
      await page.mouse.move(box.x + box.width * 0.65, box.y + 300)
      await until(page, () => document.querySelectorAll('.on .seg i')[2].className === 'at')
      await (await late).finished()
      await page.waitForTimeout(200)
      const s = await shown(page)
      assert.equal(s.at, 2)
      assert.equal(s.alt, s.caption)
      await page.quiet()
    })
    it('keeps the last good screen when one cannot load, and tries again', async () => {
      let broken = true
      const page = await open('/', DESKTOP, (p) => p.route(/claims-\d+\.webp/, (r) => (broken ? r.abort() : r.continue())))
      const box = await page.locator('.on .shot').boundingBox()
      const at = (part) => page.mouse.move(box.x + box.width * part, box.y + 300)
      await at(0.9)
      await page.waitForTimeout(300)
      assert.equal((await shown(page)).at, 0)
      broken = false
      await at(0.1); await at(0.9)
      await until(page, () => document.querySelector('.on .seg i:last-child').className === 'at')
      page.wrong.length = 0
      await page.quiet()
    })
    it('waits with the other products until the pointer moves', async () => {
      const asked = []
      const page = await open('/', DESKTOP, (p) => p.on('request', (r) => r.resourceType() === 'image' && asked.push(new URL(r.url()).pathname)))
      await page.waitForLoadState('networkidle')
      assert.deepEqual(asked.filter((p) => p.endsWith('.webp')).length, 1, asked.join())
      await page.mouse.move(700, 400); await page.mouse.move(710, 410)
      await page.waitForLoadState('networkidle')
      await page.waitForTimeout(200)
      assert.ok(asked.length >= 9, asked.join())
      await page.quiet()
    })
  })

  describe('the rules', () => {
    it('refuse, then accept, then start over', async () => {
      const page = await open('/', PHONE)
      for (const [id, say] of [['tondo', ['It is not your turn.', 'Refused. The card goes back.', 'Accepted. Every player sees it.']], ['leakscan', ['Nobody has proved this domain.', 'Refused. Prove the domain first.', 'Seven checks, one report.']], ['care', ['A new screen is ready to merge.', 'Refused. The plan was out of date.', 'Merged, after a person approved.']]]) {
        const rule = page.locator(`[data-rule=${id}]`)
        for (const line of [...say, say[0]]) {
          assert.equal(await rule.locator('.say').textContent(), line)
          await rule.locator('.act').tap()
        }
      }
      await page.quiet()
    })
    it('never lose count under a hundred fast clicks', async () => {
      const page = await open('/')
      const state = await page.evaluate(() => { const r = document.querySelector('.rule'); for (let i = 0; i < 100; i++) r.querySelector('.act').click(); return [r.dataset.state, r.querySelector('.say').textContent] })
      assert.deepEqual(state, ['1', 'Refused. The card goes back.'])
      await page.quiet()
    })
    it('copy the email, and say so only when it worked', async () => {
      const page = await open('/', DESKTOP, (_, c) => c.grantPermissions(['clipboard-read', 'clipboard-write']))
      await page.click('.copy')
      await until(page, () => document.querySelector('.copy').textContent === 'Copied')
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'gentrit.rashiti2@gmail.com')
      await until(page, () => document.querySelector('.copy').textContent === 'Copy')
      await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('no')) })
      await page.click('.copy')
      await page.waitForTimeout(100)
      assert.equal(await page.textContent('.copy'), 'Copy')
      assert.equal(await page.evaluate(() => getSelection().toString()), 'gentrit.rashiti2@gmail.com')
      await page.quiet()
    })
  })

  describe('a case', () => {
    it('steps its screens and stops at both ends', async () => {
      const page = await open('/leakscan')
      const [back, forth] = [page.locator('.stage > .foot [data-step="-1"]'), page.locator('.stage > .foot [data-step="1"]')]
      assert.equal(await back.isDisabled(), true)
      for (let i = 0; i < 12 && (await forth.isEnabled()); i++) { await forth.click(); await page.waitForTimeout(450) }
      assert.equal(await forth.isDisabled(), true)
      assert.equal(await back.isEnabled(), true)
      await page.quiet()
    })
    it('opens a screen at full size, and gives everything back on close', async () => {
      const page = await open('/leakscan')
      const link = page.locator('.reel .open').nth(1)
      await link.click()
      const dialog = page.locator('dialog.full')
      assert.equal(await dialog.isVisible(), true)
      const scrolls = () => page.evaluate(() => getComputedStyle(document.documentElement).overflowY !== 'hidden')
      assert.equal(await scrolls(), false, 'the page behind holds still')
      const name = () => dialog.locator('.what b').textContent()
      const first = await name()
      await page.keyboard.press('ArrowRight')
      assert.notEqual(await name(), first)
      await page.keyboard.press('ArrowLeft'); assert.equal(await name(), first)
      for (let i = 0; i < 60; i++) await page.keyboard.press('ArrowRight') // six times round
      assert.equal(await name(), first)
      await until(page, () => { const i = document.querySelector('.full img'); return i.complete && i.naturalWidth > 1600 })
      await page.keyboard.press('Escape')
      assert.equal(await dialog.isVisible(), false)
      assert.equal(await scrolls(), true)
      await until(page, (el) => el === document.activeElement, await link.elementHandle())
      await page.quiet()
    })
    it('closes from the button and from the ground around the picture, on a phone', async () => {
      const page = await open('/viva-fresh', PHONE)
      for (const [close, position] of [['.shut'], ['.pan', { x: 5, y: 5 }]]) {
        await page.locator('.reel .open').first().tap()
        await page.locator('dialog.full').waitFor()
        await page.locator(`dialog ${close}`).tap({ position })
        await page.locator('dialog.full').waitFor({ state: 'hidden' })
      }
      await page.quiet()
    })
    it('points at a decision on its screen', async () => {
      const page = await open('/read-to-feed')
      await page.locator('.see').first().click()
      await page.waitForTimeout(500)
      const ring = page.locator(':target .ring')
      assert.equal(await ring.isVisible(), true)
      const box = await ring.boundingBox()
      assert.ok(box.x > 0 && box.x < 1440 && box.y > 60 && box.y < 900, JSON.stringify(box))
      await page.quiet()
    })
    it('turns the reader’s pages, however fast', async () => {
      const page = await open('/read-to-feed')
      await page.locator('.reader').scrollIntoViewIfNeeded()
      await page.waitForSelector('.device')
      const place = () => page.textContent('.place p')
      await page.click('[data-turn="1"]')
      assert.equal(await place(), '13 / 96')
      await idle(page)
      assert.equal(await page.locator('.sheet-text').count(), 1)
      await page.evaluate(() => { for (let i = 0; i < 300; i++) document.querySelector(`[data-turn="${i % 7 < 4 ? 1 : -1}"]`).click() })
      await idle(page)
      const text = { '12 / 96': 'Alice was beginning', '13 / 96': 'when suddenly', '14 / 96': 'for it flashed' }[await place()]
      assert.ok((await page.textContent('.page')).startsWith(text))
      assert.equal(await page.locator('.sheet-text').count(), 1)
      await page.locator('.page').focus()
      for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowLeft')
      assert.equal(await place(), '12 / 96')
      assert.equal(await page.getAttribute('[data-turn="-1"]', 'aria-disabled'), 'true')
      await page.evaluate(() => { for (let i = 0; i < 50; i++) document.querySelector('.scanner .act').click() })
      await until(page, () => document.querySelector('.scanner').dataset.scan === 'found')
      await page.click('.scanner .act')
      assert.equal(await page.textContent('.scanner .act'), 'On shelf')
      await page.quiet()
    })
  })

  describe('moving between pages', () => {
    it('carries the screen across for a click, and moves at once for a key', async () => {
      for (const [how, moves] of [['click', true], ['key', false]]) {
        const page = await open('/', DESKTOP, (p) => p.addInitScript(() => addEventListener('pagereveal', (e) => { window.moved = false; e.viewTransition?.ready.then(() => { window.moved = true }, () => {}) })))
        const link = page.locator('.case > a').nth(1)
        if (how === 'click') await link.click()
        else { await link.focus(); await page.keyboard.press('Enter') }
        await page.waitForURL('**/bayyinah-tv')
        await page.waitForTimeout(250)
        assert.equal(await page.evaluate(() => window.moved), moves, how)
        await page.quiet()
      }
    })
    it('goes round every case and home again', async () => {
      const page = await open('/care-platform')
      const seen = new Set()
      for (let i = 0; i < 10; i++) { seen.add(new URL(page.url()).pathname); await page.locator('.onward').click(); await page.waitForURL((u) => !seen.has(u.pathname) || seen.size === 10); await page.waitForLoadState() }
      assert.equal(seen.size, 10)
      assert.equal(new URL(page.url()).pathname, '/care-platform')
      await page.quiet()
    })
    it('comes back to the same place', async () => {
      const page = await open('/', PHONE)
      await page.locator('.case > a').nth(4).scrollIntoViewIfNeeded()
      const y = await page.evaluate(() => scrollY)
      await page.locator('.case > a').nth(4).tap()
      await page.waitForURL('**/viva-fresh')
      await page.goBack()
      await page.waitForFunction((was) => Math.abs(scrollY - was) < 4, y)
      await page.quiet()
    })
    it('reaches everything from the keyboard, and the skip link skips', async () => {
      const page = await open('/')
      await page.keyboard.press('Tab')
      assert.equal(await page.evaluate(() => document.activeElement.className), 'skip')
      await page.keyboard.press('Enter')
      await page.keyboard.press('Tab')
      assert.equal(await page.evaluate(() => document.activeElement.closest('.case') !== null), true)
      await page.quiet()
    })
  })
})
