// Lists files under public/ that no built page, script or sharing card points at. `node scripts/unused.mjs` after a build;
// exits 1 when there are any, so nothing is published by accident.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const walk = (dir) => readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? walk(p) : [p] })
const text = [...walk('dist').filter((p) => /\.(html|js|css)$/.test(p)), ...walk('cv').filter((p) => p.endsWith('.html'))].map((p) => readFileSync(p, 'utf8')).join('\n')
// Asked for by name, not by a link: crawlers, licences that travel with the files they cover, the identity mark (DESIGN.md).
const KEPT = /^\/(robots\.txt|mark\.svg|licenses\/.*|fonts\/OFL-.*)$/
const idle = walk('public').map((p) => '/' + relative('public', p)).filter((p) => !KEPT.test(p) && !text.includes(p))
if (idle.length) { console.log(idle.join('\n')); process.exit(1) }
console.log('Every file in public/ is used.')
