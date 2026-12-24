// The performance benchmark: every build named on the command line, same server, same Chrome, same throttling, runs interleaved.
//   node tests/bench.mjs before=../base before2=../base after=. [--only load,open,run,mem,leak] [--match words in a row's name] [--n 5] [--out file.json]
// Each arg is name=project folder (its dist/ and vercel.json). Name one build twice to print the noise floor beside the change.
import { chromium } from 'playwright-core'
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { serve } from './serve.mjs'

const args = process.argv.slice(2)
const flag = (name, or) => { const i = args.indexOf(`--${name}`); return i < 0 ? or : args[i + 1] }
const only = flag('only', 'load,open,run,mem,leak').split(',')
const N = Number(flag('n', 5))
const builds = args.filter((a) => /^\w+=/.test(a)).map((a) => { const i = a.indexOf('='); return { name: a.slice(0, i), dir: a.slice(i + 1) } })
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }
const DESK = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }
const SLOW = { cpu: 4, net: { offline: false, latency: 150, downloadThroughput: (1.6e6 / 8), uploadThroughput: (750e3 / 8) } }
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const launch = () => chromium.launch({ channel: 'chrome', args: ['--enable-precise-memory-info', '--js-flags=--expose-gc', '--use-angle=metal', '--enable-gpu'] })

const observe = () => {
  const v = (window.__v = { cls: 0, lcp: 0, long: [], events: [] })
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) v.cls += e.value }).observe({ type: 'layout-shift', buffered: true })
  new PerformanceObserver((l) => { for (const e of l.getEntries()) v.lcp = e.startTime }).observe({ type: 'largest-contentful-paint', buffered: true })
  new PerformanceObserver((l) => { for (const e of l.getEntries()) v.long.push([e.startTime, e.duration]) }).observe({ type: 'longtask', buffered: true })
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.interactionId) v.events.push([e.name, e.duration]) }).observe({ type: 'event', durationThreshold: 16, buffered: true })
}
/** Marks, on one clock for both kinds of navigation, the last press and the first frames that show the case and a picture in its first screen. */
const clock = () => {
  const now = () => performance.timeOrigin + performance.now()
  addEventListener('pointerup', () => { sessionStorage.setItem('press', String(now())); window.__case = window.__screen = 0; requestAnimationFrame(look) }, { capture: true })
  const look = () => {
    if (location.pathname === '/care-platform') {
      const seen = [...document.images].find((i) => { const r = i.getBoundingClientRect(); return i.checkVisibility() && r.width > 150 && r.top < innerHeight })
      if (!window.__case && document.querySelector('h1')?.checkVisibility()) requestAnimationFrame(() => { window.__case ||= now() })
      if (!window.__screen && seen?.complete && seen.naturalWidth) requestAnimationFrame(() => { window.__screen ||= now() })
    }
    if (!window.__case || !window.__screen) requestAnimationFrame(look)
  }
  // Only after a press, so the idle window measures the page and not this loop.
  if (sessionStorage.getItem('press')) requestAnimationFrame(look)
  document.addEventListener('prerenderingchange', () => requestAnimationFrame(look))
}
const pressed = async (page) => {
  await page.waitForFunction(() => location.pathname === '/care-platform' && window.__case && window.__screen, undefined, { timeout: 20000 })
  return page.evaluate(() => { const from = Number(sessionStorage.getItem('press')); return { caseMs: window.__case - from, screenMs: window.__screen - from } })
}
const metrics = async (cdp) => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]))
const cpu = async (root) => { const { processInfo } = await root.send('SystemInfo.getProcessInfo'); const by = (t) => processInfo.filter((p) => p.type.toLowerCase() === t).reduce((s, p) => s + p.cpuTime, 0); return { renderer: by('renderer'), gpu: by('gpu') } }
/** Physical footprint in MB, the number Activity Monitor shows; Chrome's own helper processes only. */
const footprint = async (root) => {
  const { processInfo } = await root.send('SystemInfo.getProcessInfo')
  const of = (type) => processInfo.filter((p) => p.type.toLowerCase() === type).reduce((s, p) => {
    const text = execFileSync('/usr/bin/footprint', ['-p', String(p.id), '-f', 'bytes'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
    return s + Number(text.match(/phys_footprint: (\d+)/)?.[1] ?? text.match(/Footprint: (\d+)/)?.[1] ?? NaN)
  }, 0) / 1048576
  return { renderer: of('renderer'), gpu: of('gpu') }
}
const scrollAll = (page, pxPerFrame) => page.evaluate((step) => new Promise((done) => {
  const frames = []; let last = performance.now()
  const tick = (now) => { frames.push(now - last); last = now; const y = scrollY; scrollBy({ top: step, behavior: 'instant' }); if (scrollY === y && frames.length > 5) done(frames.slice(1)); else requestAnimationFrame(tick) }
  requestAnimationFrame(tick)
}), pxPerFrame)

async function load(url, profile, slow) {
  const browser = await launch()
  try {
    const page = await (await browser.newContext(profile)).newPage()
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Network.enable'); await cdp.send('Performance.enable')
    if (slow) { await cdp.send('Network.emulateNetworkConditions', SLOW.net); await cdp.send('Emulation.setCPUThrottlingRate', { rate: SLOW.cpu }) }
    const type = new Map(), bytes = { total: 0, Script: 0, Stylesheet: 0, Font: 0, Image: 0, Document: 0 }
    let requests = 0
    cdp.on('Network.responseReceived', (e) => type.set(e.requestId, e.type))
    cdp.on('Network.loadingFinished', (e) => { requests++; bytes.total += e.encodedDataLength; const t = type.get(e.requestId); if (t in bytes) bytes[t] += e.encodedDataLength })
    await page.addInitScript(observe)
    await page.goto(url, { waitUntil: 'load' })
    await page.waitForLoadState('networkidle')
    await wait(slow ? 1500 : 1000)
    const r = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0], fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0
      return { fcp, lcp: window.__v.lcp, load: nav.loadEventEnd, cls: window.__v.cls, tbt: window.__v.long.filter(([s]) => s + 50 > fcp).reduce((t, [, d]) => t + Math.max(0, d - 50), 0) }
    })
    const m = await metrics(cdp), first = { requests, kb: bytes.total / 1024, jsKb: bytes.Script / 1024, cssKb: bytes.Stylesheet / 1024, htmlKb: bytes.Document / 1024, imgKb: bytes.Image / 1024, fontKb: bytes.Font / 1024 }
    if (!slow) { await page.mouse.move(400, 500); await page.mouse.move(420, 520); await wait(800) }
    const moved = bytes.total / 1024
    if (!slow) { await scrollAll(page, 120); await page.waitForLoadState('networkidle'); await wait(500) }
    return { ...r, script: m.ScriptDuration * 1000, main: m.TaskDuration * 1000, ...first, ...(!slow && { kbAfterMove: moved, kbAfterScroll: bytes.total / 1024 }) }
  } finally { await browser.close() }
}

/** Opening a case from the home page on a phone with a slow network: what the visitor waits for after the tap. */
async function openCase(url, net) {
  const browser = await launch()
  try {
    const page = await (await browser.newContext(PHONE)).newPage()
    const cdp = await page.context().newCDPSession(page)
    await page.addInitScript(clock)
    await page.goto(url, { waitUntil: 'networkidle' })
    net.slow = { latency: SLOW.net.latency, rate: SLOW.net.downloadThroughput / 1000 }
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: SLOW.cpu })
    const link = page.locator('main a[href="/care-platform"]:visible').first()
    await link.scrollIntoViewIfNeeded(); await wait(1500)
    await link.tap()
    return await pressed(page)
  } finally { net.slow = null; await browser.close() }
}

/** Frame times and processor time while scrolling the whole home at one steady speed, then 3 s at rest, then a case open. */
async function run(url, profile, rate) {
  const browser = await launch()
  try {
    const root = await browser.newBrowserCDPSession()
    const page = await (await browser.newContext(profile)).newPage()
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Performance.enable')
    await page.addInitScript(observe); await page.addInitScript(clock)
    await page.goto(url, { waitUntil: 'networkidle' })
    await wait(2000)
    // Warm every lazy picture first, so the pass measures drawing and not decoding a cold cache.
    await scrollAll(page, 120); await wait(500)
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await wait(1200)
    if (rate > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate })
    const c0 = await cpu(root), m0 = await metrics(cdp)
    const frames = await scrollAll(page, 40)
    const c1 = await cpu(root), m1 = await metrics(cdp)
    await wait(1000)
    const i0 = await cpu(root), n0 = await metrics(cdp)
    await wait(3000)
    const i1 = await cpu(root), n1 = await metrics(cdp)
    const sorted = [...frames].sort((a, b) => a - b), at = (p) => sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))]
    const n = frames.length
    await page.evaluate(() => { window.__v.events.length = 0 })
    // The same disclosure exists on both home pages: its longest event is the interaction delay (Chrome rounds to 8 ms).
    await page.locator('summary:visible').last().click(); await wait(400)
    const inp = await page.evaluate(() => Math.max(0, ...window.__v.events.map((e) => e[1])))
    const link = page.locator('main a[href="/care-platform"]:visible').first()
    await link.scrollIntoViewIfNeeded(); await wait(900)
    await link.click()
    const open = await pressed(page)
    return {
      frames: n, p50: at(0.5), p95: at(0.95), worst: sorted[n - 1], dropped: frames.filter((f) => f > 25).length / n * 100,
      mainPerFrame: (m1.TaskDuration - m0.TaskDuration) * 1000 / n, rendererPerFrame: (c1.renderer - c0.renderer) * 1000 / n, gpuPerFrame: (c1.gpu - c0.gpu) * 1000 / n,
      idleMain: (n1.TaskDuration - n0.TaskDuration) / 3 * 100, idleCpu: (i1.renderer + i1.gpu - i0.renderer - i0.gpu) / 3 * 100, inp, ...open,
    }
  } finally { await browser.close() }
}

async function mem(url, profile) {
  const browser = await launch()
  try {
    const root = await browser.newBrowserCDPSession()
    const page = await (await browser.newContext(profile)).newPage()
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Performance.enable'); await cdp.send('HeapProfiler.enable')
    await wait(500)
    const blank = await footprint(root)
    await page.goto(url, { waitUntil: 'networkidle' }); await wait(2500)
    await cdp.send('HeapProfiler.collectGarbage'); await wait(300)
    const top = { ...(await footprint(root)), m: await metrics(cdp) }
    // A pointer crossing the whole first screen wakes whatever waits for it.
    if (!profile.hasTouch) { for (let y = 100; y < 880; y += 40) for (const x of [80, 400, 720, 1040, 1360]) { await page.mouse.move(x, y); await wait(12) } await wait(1000) }
    const moved = await footprint(root)
    await scrollAll(page, 60); await wait(800)
    const full = { ...(await footprint(root)) }
    await cdp.send('HeapProfiler.collectGarbage'); await wait(300)
    const m = await metrics(cdp)
    return { heap: top.m.JSHeapUsedSize / 1048576, nodes: top.m.Nodes, listeners: top.m.JSEventListeners, renderer: top.renderer - blank.renderer, gpu: top.gpu - blank.gpu, total: top.renderer + top.gpu - blank.renderer - blank.gpu, pointedTotal: moved.renderer + moved.gpu - blank.renderer - blank.gpu, scrolledTotal: full.renderer + full.gpu - blank.renderer - blank.gpu, scrolledHeap: m.JSHeapUsedSize / 1048576 }
  } finally { await browser.close() }
}

/** Opens and leaves a case 24 times; growth per round trip after warm-up is the leak. */
async function leak(url) {
  const browser = await launch()
  try {
    const page = await (await browser.newContext(DESK)).newPage()
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Performance.enable'); await cdp.send('HeapProfiler.enable')
    await page.goto(url, { waitUntil: 'networkidle' }); await wait(1500)
    const sample = async () => { await cdp.send('HeapProfiler.collectGarbage'); await cdp.send('HeapProfiler.collectGarbage'); const m = await metrics(cdp); return { heap: m.JSHeapUsedSize / 1024, nodes: m.Nodes, listeners: m.JSEventListeners } }
    const trip = async () => {
      await page.evaluate(() => [...document.querySelectorAll('main a[href="/care-platform"]')].find((a) => a.checkVisibility()).click())
      await page.waitForURL('**/care-platform'); await wait(350)
      await page.goBack(); await page.waitForURL((u) => u.pathname === '/'); await wait(250)
    }
    for (let i = 0; i < 4; i++) await trip()
    const a = await sample()
    for (let i = 0; i < 20; i++) await trip()
    const b = await sample()
    return { heapKbPerTrip: (b.heap - a.heap) / 20, nodesPerTrip: (b.nodes - a.nodes) / 20, listenersPerTrip: (b.listeners - a.listeners) / 20 }
  } finally { await browser.close() }
}

const median = (xs) => { const s = xs.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : NaN }
const servers = await Promise.all(builds.map(async (b) => ({ ...b, ...(await serve(join(b.dir, 'dist'), { config: join(b.dir, 'vercel.json') })) })))
const jobs = {
  load: [['load phone, slow 4G, 4x CPU', (u) => load(u + '/', PHONE, true)], ['load desktop', (u) => load(u + '/', DESK, false)], ['load case, phone, slow', (u) => load(u + '/care-platform', PHONE, true)]],
  open: [['open a case, phone, slow 4G', (u, net) => openCase(u + '/', net)]],
  run: [['scroll desktop', (u) => run(u + '/', DESK, 1)], ['scroll phone, 4x CPU', (u) => run(u + '/', PHONE, 4)]],
  mem: [['memory desktop', (u) => mem(u + '/', DESK)], ['memory phone', (u) => mem(u + '/', PHONE)]],
  leak: [['case open and back', (u) => leak(u + '/')]],
}
const out = { chrome: null, date: new Date().toISOString(), n: N, results: {} }
{ const b = await launch(); out.chrome = b.version(); await b.close() }
for (const group of only) for (const [label, job] of jobs[group].filter(([l]) => l.includes(flag('match', '')))) {
  const rows = Object.fromEntries(servers.map((s) => [s.name, []]))
  const n = group === 'leak' ? 1 : N
  for (let i = 0; i < n; i++) for (const s of i % 2 ? [...servers].reverse() : servers) rows[s.name].push(await job(s.url, s.net))
  const keys = Object.keys(rows[servers[0].name][0])
  out.results[label] = Object.fromEntries(servers.map((s) => [s.name, { median: Object.fromEntries(keys.map((k) => [k, median(rows[s.name].map((r) => r[k]))])), raw: rows[s.name] }]))
  if (flag('out')) writeFileSync(flag('out'), JSON.stringify(out, null, 1)) // after every row, so a later failure loses nothing
  console.log(`\n${label} (n=${n})`)
  for (const k of keys) console.log(`  ${k.padEnd(17)}` + servers.map((s) => { const v = rows[s.name].map((r) => r[k]); return `${s.name} ${median(v).toFixed(2).padStart(9)} [${Math.min(...v).toFixed(1)}–${Math.max(...v).toFixed(1)}]` }).join('   '))
}
servers.forEach((s) => s.close())
