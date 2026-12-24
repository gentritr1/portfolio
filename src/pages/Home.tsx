import { cases, type Case } from '../content/cases'
import { areas } from '../content/projects'
import { about, capabilities, results, rules, site, skills, type Rule } from '../content/site'
import { files, ground, isPhone, Out, Picture, TILES } from './parts'

/** One product: a row that drives the stage on a desktop, a tile everywhere else. Same markup, same link. */
function Row({ c, first }: { c: Case; first: boolean }) {
  const screens = c.stage.map((i) => c.screens[i])
  const lead = screens[0]
  const more = screens.map((s) => { const f = files(s); return [f.src, f.srcSet ?? '', s.name] })
  return (
    <li className={`case ${isPhone(lead) ? 'phone' : 'wide'}${first ? ' on' : ''}`} style={ground(c, files(lead).face)}>
      <a href={`/${c.slug}`}>
        <span className="name">{c.name}</span>
        <span className="kind">{c.kind}</span>
        <span className="shot" data-screens={screens.length > 1 ? JSON.stringify(more) : undefined}>
          <span className="frame"><Picture screen={lead} narrow={TILES} eager={first} sizes="(min-width: 68rem) 58vw, (min-width: 44rem) 45vw, 90vw" /></span>
          <span className="cap">
            <span className="what">{lead.name}</span>
            {screens.length > 1 && <span className="seg" aria-hidden="true">{screens.map((s, i) => <i key={s.src} className={i ? undefined : 'at'} />)}</span>}
            <span className={c.reach ? 'tail reach' : 'tail'}>{c.reach?.label ?? (c.invented ? 'Real product screens, invented data.' : '')}</span>
          </span>
        </span>
      </a>
    </li>
  )
}

const Check = ({ label, i }: { label: string; i: number }) => <li style={{ '--i': i } as React.CSSProperties}><i className="tick" aria-hidden="true" />{label}</li>

function Board({ rule }: { rule: Rule }) {
  if (rule.id === 'tondo')
    return <div className="table" aria-hidden="true"><i className="seat" /><i className="seat" /><i className="seat" /><i className="seat you" /><i className="turn" /><i className="card" /><i className="card held" /><i className="card held" /></div>
  return (
    <div className="sheet">
      {rule.id === 'leakscan' && <p className="domain"><span>your-app.com</span></p>}
      <ul className="checks">{rule.checks?.map((c, i) => <Check key={c} label={c} i={i} />)}</ul>
    </div>
  )
}

const number = (n: number, unit?: string) => `${n.toLocaleString('en-US')}${unit ? ` ${unit}` : ''}`

const Terms = ({ title, rows }: { title: string; rows: [string, string][] }) => (
  <details><summary>{title}</summary><dl className="terms">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></details>
)

export function Home() {
  return (
    <main id="main">
      <section className="work" id="work" aria-labelledby="claim">
        <div className="claim">
          <h1 id="claim">Web and mobile products. From the first screen to release.</h1>
          <p>Software engineer: frontend, backend and mobile. 5+ years, mostly for healthcare teams, learning platforms and consumer apps. Based in Kosovo, open to hybrid or remote work.</p>
        </div>
        <ul className="index">{cases.map((c, i) => <Row key={c.slug} c={c} first={i === 0} />)}</ul>
        <p className="note">Real product screens. Healthcare, design system, Offday and LeakScan screens show invented data.</p>
      </section>

      <section className="band" id="rules" aria-labelledby="rules-h">
        <h2 id="rules-h">Try to break the rules.</h2>
        <div className="rules">
          {rules.map((r) => (
            <article key={r.id} className="rule" data-rule={r.id} data-state="0" data-steps={JSON.stringify(r.steps)}>
              <div className="board">
                <Board rule={r} />
                <p className="say" role="status">{r.steps[0].say}</p>
                <button type="button" className="act">{r.steps[0].act}</button>
              </div>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
              {r.link.href.startsWith('/') ? <a className="go" href={r.link.href}>{r.link.label}</a> : <Out href={r.link.href}>{r.link.label}</Out>}
            </article>
          ))}
        </div>
        <p className="note">Drawings of the rules, not product screens.</p>
      </section>

      <section className="band" id="results" aria-labelledby="results-h">
        <h2 id="results-h">Before and after</h2>
        <div className="results">
          {results.map((r) => (
            <article key={r.name}>
              <h3>{r.name}</h3>
              {r.bars.map((b) => (
                <div className="scale" key={b.label} style={{ '--p': `${(b.after / b.before) * 100}%` } as React.CSSProperties}>
                  <p>{b.label}</p>
                  <p className="was"><span className="sr">Before: </span><b>{number(b.before, b.unit)}</b></p>
                  <p className="now"><span className="sr">After: </span><b>{number(b.after, b.unit)}</b></p>
                </div>
              ))}
              <p>{r.note}</p>
              <p className="source">Source: {r.source}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="band about" id="about" aria-labelledby="about-h">
        <h2 id="about-h">From the interface to the whole product.</h2>
        <div>
          {about.map((p) => <p key={p}>{p}</p>)}
          <Terms title="Capabilities" rows={capabilities} />
          <Terms title="Skills" rows={skills} />
        </div>
      </section>

      <section className="band" id="projects" aria-labelledby="projects-h">
        <h2 id="projects-h">All projects</h2>
        {areas.map((a) => (
          <div className="area" key={a.name}>
            <h3>{a.name} <span>{a.years}</span></h3>
            <ul>
              {a.projects.map((p) => (
                <li key={p.name}>
                  <p className="name">
                    {p.case ? <a className="go" href={`/${p.case}`}>{p.name}</a> : p.link ? <Out href={p.link.href}>{p.name}<span className="sr">, {p.link.label}</span></Out> : p.name}
                  </p>
                  <p>{p.line}</p>
                  <p className="meta">{[p.role, p.years].filter(Boolean).join(' · ')}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="band contact" id="contact" aria-labelledby="contact-h">
        <h2 id="contact-h" className="sr">Contact</h2>
        <p className="mail"><a href={`mailto:${site.email}`}>{site.email}</a> <button type="button" className="copy" data-copy={site.email}><span>Copy</span></button></p>
        <p className="ways"><Out href={site.github}>GitHub</Out><Out href={site.linkedin}>LinkedIn</Out><Out href={site.cv}>CV (PDF)</Out></p>
      </section>
    </main>
  )
}
