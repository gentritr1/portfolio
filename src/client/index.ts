/** The home page's list of products and the stage beside it (site.css shows the stage only to a mouse on a wide window). */

type Entry = [src: string, srcSet: string, name: string]
interface Shown { entries: Entry[]; pictures: (HTMLElement | undefined)[]; want: number }

const PAUSE = 120

export function index(work: HTMLElement) {
  const staged = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 68rem)')
  const shown = new Map<HTMLElement, Shown>()
  let on = work.querySelector<HTMLElement>('.on')!
  let timer = 0

  const pick = (row: HTMLElement) => {
    if (row === on) return
    on.classList.remove('on')
    row.classList.add('on')
    on = row
  }

  /** Put screen `i` of this product in the frame, once it is ready to paint. The last one asked for wins. */
  const screen = (row: HTMLElement, i: number) => {
    const shot = row.querySelector<HTMLElement>('.shot')!
    if (!shot.dataset.screens) return
    const frame = shot.querySelector<HTMLElement>('.frame')!
    let s = shown.get(row)
    if (!s) shown.set(row, (s = { entries: JSON.parse(shot.dataset.screens), pictures: [frame.firstElementChild as HTMLElement], want: 0 }))
    const { entries, pictures } = s
    i = Math.max(0, Math.min(entries.length - 1, i))
    if (i === s.want) return
    s.want = i
    const [src, srcSet, name] = entries[i]
    const picture = (pictures[i] ??= Object.assign(new Image(), { sizes: '58vw', srcset: srcSet, src, alt: name }))
    const image = picture.querySelector('img') ?? (picture as HTMLImageElement)
    image.decode().then(() => {
      if (s.want !== i) return
      frame.replaceChildren(picture)
      shot.querySelector('.what')!.textContent = name
      shot.querySelectorAll('.seg i').forEach((mark, at) => mark.classList.toggle('at', at === i))
    }, () => { if (s.want === i) s.want = pictures.indexOf(frame.firstElementChild as HTMLElement); pictures[i] = undefined })
  }

  /** The other products' first screens load once the visitor starts moving, so choosing one never waits. */
  const wake = () => { if (staged.matches) work.classList.add('awake') }
  addEventListener('pointermove', wake, { once: true, passive: true })
  work.addEventListener('focusin', wake, { once: true })

  work.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || !staged.matches) return
    const target = e.target as Element
    const row = target.closest<HTMLElement>('.case')
    clearTimeout(timer)
    if (!row) return
    const shot = target.closest('.shot')
    if (shot) {
      const { left, width } = shot.getBoundingClientRect()
      const count = shot.querySelectorAll('.seg i').length
      if (count) screen(row, Math.floor(((e.clientX - left) / width) * count))
      return
    }
    // A pointer on its way to the stage crosses other rows; crossing is not choosing.
    if (e.movementX > Math.abs(e.movementY)) timer = window.setTimeout(pick, PAUSE, row)
    else pick(row)
  }, { passive: true })

  work.addEventListener('focusin', (e) => {
    const row = (e.target as Element).closest<HTMLElement>('.case')
    if (row && staged.matches) pick(row)
  })
  work.addEventListener('keydown', (e) => {
    const row = (e.target as Element).closest<HTMLElement>('.case')
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (!row || !step || !staged.matches || e.altKey || e.metaKey || e.ctrlKey) return
    e.preventDefault()
    screen(row, (shown.get(row)?.want ?? 0) + step)
  })
}
