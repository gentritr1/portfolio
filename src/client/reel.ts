/** A case's strip of screens: buttons that step it, and any screen at full size. The strip itself is a native scroller. */
export function reel(stage: HTMLElement) {
  const strip = stage.querySelector<HTMLElement>('.reel')!
  const items = [...strip.children] as HTMLElement[]
  const [back, forth] = stage.querySelectorAll<HTMLButtonElement>(':scope > .foot [data-step]')
  const still = matchMedia('(prefers-reduced-motion: reduce)')

  const left = (item: HTMLElement) => item.offsetLeft - items[0].offsetLeft
  const at = () => items.reduce((best, item, i) => (Math.abs(left(item) - strip.scrollLeft) < Math.abs(left(items[best]) - strip.scrollLeft) ? i : best), 0)
  const ends = () => {
    if (!back) return
    const room = strip.scrollWidth - strip.clientWidth
    back.disabled = strip.scrollLeft < 2
    forth.disabled = strip.scrollLeft > room - 2
    back.parentElement!.hidden = room < 2
  }
  const step = (by: number, instant: boolean) => {
    const item = items[Math.max(0, Math.min(items.length - 1, at() + by))]
    strip.scrollTo({ left: left(item), behavior: instant || still.matches ? 'instant' : 'smooth' })
  }
  for (const button of [back, forth]) button?.addEventListener('click', (e) => step(Number(button.dataset.step), e.detail === 0))
  strip.addEventListener('scroll', ends, { passive: true })
  new ResizeObserver(ends).observe(strip)

  // Full size
  const full = stage.querySelector<HTMLDialogElement>('dialog')!
  const image = full.querySelector('img')!, caption = full.querySelector('.what')!
  const links = items.map((item) => item.querySelector<HTMLAnchorElement>('.open')!)
  let open = 0
  const show = (i: number) => {
    open = (i + links.length) % links.length
    const link = links[open], small = link.querySelector('img')!
    // The copy already on the page stands in until the full capture arrives.
    image.style.backgroundImage = small.currentSrc ? `url("${small.currentSrc}")` : ''
    image.width = Number(link.dataset.w) / 2
    image.height = Number(link.dataset.h) / 2
    image.alt = small.alt
    image.src = link.href
    caption.replaceChildren(...[...items[open].querySelector('.what')!.childNodes].map((n) => n.cloneNode(true)))
    full.querySelector('.pan')!.scrollTo(0, 0)
  }
  links.forEach((link, i) => link.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    show(i)
    full.showModal()
  }))
  full.addEventListener('close', () => {
    image.removeAttribute('src')
    links[open].focus({ preventScroll: true })
    strip.scrollTo({ left: left(items[open]), behavior: 'instant' })
  })
  full.addEventListener('click', (e) => {
    const target = e.target as Element
    const by = target.closest<HTMLElement>('[data-step]')
    if (by) show(open + Number(by.dataset.step))
    else if (!target.closest('img, .what')) full.close()
  })
  full.addEventListener('keydown', (e) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (by && links.length > 1) { e.preventDefault(); show(open + by) }
  })
}
