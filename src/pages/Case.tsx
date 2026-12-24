import { cases, type Case, type Screen } from '../content/cases'
import { files, ground, isPhone, Out, PHONE, Picture } from './parts'

const id = (s: Screen, c: Case) => `screen-${c.screens.indexOf(s) + 1}`

/** Every screen in one strip, the one the home page led with first. Each opens at full size. */
function Reel({ c }: { c: Case }) {
  const lead = c.screens[c.stage[0]]
  const screens = [lead, ...c.screens.filter((s) => s !== lead)]
  const steps = (
    <p className="steps">
      <button type="button" data-step="-1" aria-label="Previous screen"><i className="back" aria-hidden="true" /></button>
      <button type="button" data-step="1" aria-label="Next screen"><i className="forth" aria-hidden="true" /></button>
    </p>
  )
  return (
    <section className="stage" style={ground(c)} aria-label="Screens" data-count={screens.length}>
      <ol className="reel" tabIndex={0} aria-label={`${c.name} screens`}>
        {screens.map((s, i) => {
          const { full, face, width, height } = files(s)
          return (
            <li key={s.src} id={id(s, c)} className={isPhone(s) ? 'phone' : 'wide'} style={{ '--ratio': width / height, '--face': face } as React.CSSProperties}>
              <a className="open" href={full.src} data-w={full.width} data-h={full.height} aria-label={`${s.name}, at full size`}>
                <Picture screen={s} alt={s.alt} narrow={i ? undefined : PHONE} eager={i === 0} sizes={isPhone(s) ? '300px' : '(min-width: 62rem) 62vw, 86vw'} />
                {s.mark && <i className="ring" aria-hidden="true" style={{ left: `${s.mark.x * 100}%`, top: `${s.mark.y * 100}%` }} />}
              </a>
              <p className="what"><b>{s.name}</b> {s.line}</p>
            </li>
          )
        })}
      </ol>
      <div className="foot">
        <p className="tail">{c.invented && 'Real product screens, invented data.'}</p>
        {screens.length > 1 && steps}
      </div>
      <dialog className="full" aria-label={`${c.name}, full size`}>
        <div className="pan"><img alt="" /></div>
        <div className="foot"><p className="what" role="status" />{screens.length > 1 && steps}<button type="button" className="shut" aria-label="Close"><i className="cross" aria-hidden="true" /></button></div>
      </dialog>
    </section>
  )
}

/** The road not taken reads quieter than the choice: from "rather than" or "instead of" to the end. */
function Road({ text }: { text: string }) {
  const at = text.search(/\b(rather than|instead of)\b/)
  return at < 0 ? text : <>{text.slice(0, at)}<span className="not">{text.slice(at)}</span></>
}

const Points = ({ items }: { items: string[] }) => <ul className="points">{items.map((x) => <li key={x}>{x}</li>)}</ul>

export function CasePage({ c }: { c: Case }) {
  const at = cases.indexOf(c)
  const next = cases[(at + 1) % cases.length], previous = cases.at(at - 1)!
  const s = c.story
  return (
    <main id="main" className="read">
      <header className="top">
        <h1>{c.heading}</h1>
        <p className="meta">{[c.name, c.kind, c.role, c.years].join(' · ')}</p>
      </header>

      <Reel c={c} />

      <div className="facts">
        {c.result && <p className="result">{c.result}</p>}
        {(c.numbers || c.reach) && (
          <ul className="numbers">
            {c.numbers?.map((n) => <li key={n.label}><b>{n.value}{n.to && <><i className="to" aria-hidden="true" /><span className="sr"> to </span>{n.to}</>}</b>{n.label}</li>)}
            {c.reach && <li><b>100K+</b><Out href={c.reach.href}>Google Play downloads, October 2026</Out></li>}
          </ul>
        )}
      </div>

      {c.slug === 'read-to-feed' && (
        <section className="reader" aria-labelledby="reader-h">
          <h2 id="reader-h">Try the reader.</h2>
          <div className="reader-stage" data-reader style={ground(c)} />
          <p className="note">Rebuilt in code for this page. Text: Alice’s Adventures in Wonderland.</p>
        </section>
      )}

      {c.context && (
        <section><h2>The product</h2>
          <dl className="terms">
            <div><dt>What it is</dt><dd>{c.context.product}</dd></div>
            <div><dt>Who uses it</dt><dd>{c.context.users}</dd></div>
            <div><dt>Role</dt><dd>{c.context.role}</dd></div>
            <div><dt>Time</dt><dd>{c.context.time}</dd></div>
          </dl>
        </section>
      )}
      {c.problem && <section><h2>{c.problem.title}</h2><Points items={c.problem.items} /></section>}
      {c.decisions && (
        <section><h2>What was decided</h2>
          <ul className="points">
            {c.decisions.map((d, i) => {
              const shown = c.screens.find((x) => x.mark?.decision === i)
              return <li key={d}><Road text={d} />{shown && <> <a className="see" href={`#${id(shown, c)}`}>Show on screen</a></>}</li>
            })}
          </ul>
        </section>
      )}
      {c.differently && <section><h2>What to do differently</h2><p>{c.differently}</p></section>}
      {s && (
        <section><h2>{s.heading}</h2>
          <div>
            <p>{s.context}</p>
            <dl className="terms">
              <div><dt>Decision</dt><dd>{s.decision}</dd></div>
              <div><dt>Evidence</dt><dd>{s.evidence}</dd></div>
              <div><dt>Limits</dt><dd>{s.tradeoff}</dd></div>
            </dl>
          </div>
        </section>
      )}
      {c.layers && (
        <section><h2>{c.layersTitle ?? 'How it is built'}</h2>
          <ul className="layers">{c.layers.map((l) => <li key={l.title}><h3>{l.title}</h3><p className="meta">{l.stack}</p><p>{l.description}</p></li>)}</ul>
        </section>
      )}
      {c.record && (
        <section><h2>{c.record.title}</h2>
          <ol className="record">{c.record.rows.map((r) => <li key={r.what}><p><time>{r.when}</time> <b>{r.what}</b></p><pre tabIndex={0} aria-label={r.what}>{r.lines.join('\n')}</pre></li>)}</ol>
        </section>
      )}
      {c.engineering?.map((e) => <section key={e.title}><h2>{e.title}</h2><Points items={e.items} /></section>)}
      {c.links && <section><h2>Links</h2><p className="ways">{c.links.map((l) => <Out key={l.href} href={l.href}>{l.label}</Out>)}</p></section>}

      <nav className="next" aria-label="More cases">
        <a className="onward" href={`/${next.slug}`} style={ground(next)}>
          <span className="name">{next.name}</span>
          <span className="kind">{next.heading}</span>
          <span className={isPhone(next.screens[next.stage[0]]) ? 'frame phone' : 'frame wide'}><Picture screen={next.screens[next.stage[0]]} narrow={PHONE} sizes="(min-width: 62rem) 40vw, 90vw" /></span>
        </a>
        <a className="prior" href={`/${previous.slug}`}>Previous: {previous.name}</a>
      </nav>
    </main>
  )
}
