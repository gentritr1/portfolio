import { renderToStaticMarkup } from 'react-dom/server'
import { cases } from './content/cases'
import { site } from './content/site'
import { CasePage } from './pages/Case'
import { Home } from './pages/Home'

interface Page { path: string; title: string; description: string; body: React.ReactNode }

const pages: Page[] = [
  { path: '/', title: site.title, description: site.description, body: <Home /> },
  ...cases.map((c) => ({ path: `/${c.slug}`, title: `${c.name} - ${site.name}`, description: c.result ?? `${c.heading} ${c.story?.decision ?? ''}`.trim(), body: <CasePage c={c} /> })),
]
const missing: Page = {
  path: '/404', title: `Page not found - ${site.name}`, description: site.description,
  body: <main id="main" className="missing"><h1>This page is no longer here.</h1><p><a className="go" href="/">See the work</a></p></main>,
}

const Html = ({ page, origin, head }: { page: Page; origin: string; head: string }) => {
  const url = origin + page.path, image = origin + site.image, home = page.path === '/' ? '' : '/'
  return (
    <html lang="en">
      <head dangerouslySetInnerHTML={{ __html: renderToStaticMarkup(
        <>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
          <title>{page.title}</title>
          <meta name="description" content={page.description} />
          {page === missing ? <meta name="robots" content="noindex" /> : <link rel="canonical" href={url} />}
          <meta property="og:type" content="website" />
          <meta property="og:url" content={url} />
          <meta property="og:title" content={page.title} />
          <meta property="og:description" content={page.description} />
          <meta property="og:image" content={image} />
          <meta property="og:image:width" content="1200" />
          <meta property="og:image:height" content="630" />
          <meta property="og:image:alt" content={site.imageAlt} />
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="color-scheme" content="light dark" />
          <meta name="theme-color" content="#fafafa" media="(prefers-color-scheme: light)" />
          <meta name="theme-color" content="#0b0b0b" media="(prefers-color-scheme: dark)" />
          <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
          <link rel="preload" href="/fonts/Archivo.woff2" as="font" type="font/woff2" crossOrigin="" />
          <script dangerouslySetInnerHTML={{ __html: "document.documentElement.className='js'" }} />
          <script type="speculationrules" dangerouslySetInnerHTML={{ __html: '{"prefetch":[{"where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":"/*.*"}}]},"eagerness":"eager"}]}' }} />
        </>,
      ) + head }} />
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="bar">
          <a href="/" className="me">{site.name}</a>
          <nav aria-label="Main"><a href={`${home}#work`}>Work</a><a href={`${home}#about`}>About</a><a href={site.cv} target="_blank" rel="noreferrer">CV<span className="sr"> (PDF, opens in a new tab)</span></a><a href={`mailto:${site.email}`}>Email</a></nav>
        </header>
        {page.body}
      </body>
    </html>
  )
}

/** One page's HTML, or the 404 page's when the path is not one of ours. `head` is what the build adds: styles and script. */
export function render(path: string, origin: string, head: string) {
  const page = pages.find((p) => p.path === path) ?? missing
  return { found: page !== missing, html: '<!doctype html>' + renderToStaticMarkup(<Html page={page} origin={origin} head={head} />) }
}
export const paths = pages.map((p) => p.path)
export const sitemap = (origin: string) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>${origin}${p}</loc></url>`).join('\n')}\n</urlset>\n`
