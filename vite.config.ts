import { defineConfig, runnerImport, type Plugin } from 'vite'

type Pages = typeof import('./src/render.tsx')
const PAGES = './src/render.tsx'

/** Where the site lives, for canonical and social URLs. Vercel names the production host at build time. */
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL
const origin = new URL(process.env.VITE_SITE_URL || (host ? `https://${host}` : 'https://www.gentrit.tech')).origin

/** Renders every page to a file at build time. React is the template language; none of it reaches the browser. */
function staticPages(): Plugin {
  return {
    name: 'static-pages',
    configureServer: (server) => () => {
      server.middlewares.use(async (req, res, next) => {
        try {
          const path = new URL(req.originalUrl ?? '/', origin).pathname
          if (path.endsWith('.html')) return next()
          const { render } = (await server.ssrLoadModule(PAGES)) as Pages
          const page = render(path, origin, '<link rel="stylesheet" href="/src/styles/site.css"><script type="module" src="/src/client/main.ts"></script>')
          res.statusCode = page.found ? 200 : 404
          res.setHeader('Content-Type', 'text/html')
          res.end(await server.transformIndexHtml(path, page.html))
        } catch (error) { next(error) }
      })
    },
    handleHotUpdate: ({ file, server }) => { if (/\.(tsx|json)$|\/content\//.test(file)) server.ws.send({ type: 'full-reload' }) },
    async generateBundle(_, bundle) {
      const { module } = await runnerImport<Pages>(PAGES)
      let css = '', script = ''
      for (const [name, file] of Object.entries(bundle)) {
        if (file.type === 'chunk' && file.isEntry) script = file.fileName
        // The stylesheet is smaller than one more round trip, so each page carries it.
        if (file.type === 'asset' && name.endsWith('.css')) { css += file.source; delete bundle[name] }
      }
      const head = `<style>${css}</style><script type="module" src="/${script}"></script>`
      for (const path of [...module.paths, '/404'])
        this.emitFile({ type: 'asset', fileName: `${path === '/' ? 'index' : path.slice(1)}.html`, source: module.render(path, origin, head).html })
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: module.sitemap(origin) })
    },
  }
}

export default defineConfig({
  appType: 'mpa',
  oxc: { jsx: { runtime: 'automatic' } },
  build: { modulePreload: false, rolldownOptions: { input: 'src/client/main.ts' } },
  plugins: [staticPages()],
})
