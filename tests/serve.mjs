// Serves a build the way Vercel does: vercel.json's headers, rewrites and redirects, and Brotli for text. Zero dependencies.
import { createServer } from 'node:http'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { extname, join, relative, sep } from 'node:path'
import { brotliCompressSync, constants } from 'node:zlib'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' }
const TEXT = new Set(['.html', '.js', '.css', '.json', '.svg', '.txt', '.xml'])

/** Vercel's path syntax, as far as vercel.json uses it: `:name`, `:name(a|b)` and `(.*)`. */
const pattern = (source) => {
  const names = []
  const body = source.replace(/:(\w+)(\([^)]*\))?|\(\.\*\)/g, (m, name, group) => { if (!name) return '(?:.*)'; names.push(name); return group ?? '([^/]+)' })
  return { re: new RegExp(`^${body}$`), names }
}
const compile = (rules = []) => rules.map((rule) => ({ ...rule, ...pattern(rule.source) }))
const fill = (to, rule, match) => rule.names.reduce((url, name, i) => url.replace(`:${name}`, match[i + 1]), to)

export async function serve(dir, { config, port = 0 } = {}) {
  const { headers = [], rewrites = [], redirects = [], cleanUrls = false } = JSON.parse(readFileSync(config, 'utf8'))
  const rules = { headers: compile(headers), rewrites: compile(rewrites), redirects: compile(redirects) }
  const files = new Map()
  const walk = (at) => { for (const name of readdirSync(at)) { const path = join(at, name); if (statSync(path).isDirectory()) walk(path); else files.set('/' + relative(dir, path).split(sep).join('/'), path) } }
  walk(dir)
  const packed = new Map()
  const read = (key) => {
    if (!packed.has(key)) {
      const raw = readFileSync(files.get(key)), ext = extname(key)
      packed.set(key, { raw, etag: `"${createHash('md5').update(raw).digest('hex')}"`, type: TYPES[ext] ?? 'application/octet-stream', br: TEXT.has(ext) ? brotliCompressSync(raw, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }) : null })
    }
    return packed.get(key)
  }
  const find = (path) => files.has(path) ? path : cleanUrls && files.has(`${path}.html`) ? `${path}.html` : path === '/' ? '/index.html' : null
  // `slow` is a network { latency ms, bytes per ms } shared by every request. DevTools' own throttle misses prefetches.
  const net = { slow: null }, hits = []
  let free = 0
  const send = (res, body) => {
    if (!net.slow) return res.end(body)
    const now = Date.now()
    free = Math.max(free, now + net.slow.latency) + (body?.length ?? 0) / net.slow.rate
    setTimeout(() => res.end(body), free - now)
  }
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    for (const r of rules.redirects) { const m = path.match(r.re); if (m) { res.writeHead(r.permanent ? 308 : 307, { location: fill(r.destination, r, m) }); return res.end() } }
    let key = find(path)
    if (!key) for (const r of rules.rewrites) { const m = path.match(r.re); if (m) { key = find(fill(r.destination, r, m)); break } }
    const status = key ? 200 : 404
    key ??= files.has('/404.html') ? '/404.html' : null
    if (!key) { res.writeHead(404); return res.end('Not found') }
    const { raw, br, type, etag } = read(key)
    const out = { 'content-type': type, etag }
    for (const r of rules.headers) if (r.re.test(path)) for (const h of r.headers) out[h.key.toLowerCase()] = h.value
    const body = br && /\bbr\b/.test(req.headers['accept-encoding'] ?? '') ? (out['content-encoding'] = 'br', br) : raw
    if (req.headers['if-none-match'] === etag) { hits.push({ path, bytes: 0 }); res.writeHead(304, out); return send(res) }
    out['content-length'] = body.length
    hits.push({ path, bytes: body.length })
    res.writeHead(status, out)
    send(res, req.method === 'HEAD' ? undefined : body)
  })
  for (const key of files.keys()) if (TEXT.has(extname(key))) read(key)
  await new Promise((done) => server.listen(port, '127.0.0.1', done))
  return { url: `http://127.0.0.1:${server.address().port}`, net, hits, close: () => { server.closeAllConnections(); server.close() } }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [dir = 'dist', port = '4180', config = 'vercel.json'] = process.argv.slice(2)
  console.log((await serve(dir, { config, port: Number(port) })).url)
}
