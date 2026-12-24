// The whole site works without this file. It adds what HTML cannot do: the stage that follows the pointer, the rules that
// answer back, stepping through screens, copying the email.
import '../styles/site.css'
import { index } from './index'
import { reel } from './reel'
import { rule } from './rule'

const all = <T extends HTMLElement>(selector: string) => document.querySelectorAll<T>(selector)

const work = document.querySelector<HTMLElement>('.work')
if (work) index(work)
all('.rule').forEach(rule)
all('.stage').forEach(reel)

all<HTMLButtonElement>('.copy').forEach((button) => {
  const label = button.firstElementChild!
  let timer = 0
  button.addEventListener('click', async () => {
    const done = await navigator.clipboard?.writeText(button.dataset.copy!).then(() => true, () => false)
    if (!done) {
      // No clipboard here: leave the address selected, one keystroke from copied.
      getSelection()?.selectAllChildren(button.previousElementSibling ?? button)
      return
    }
    label.textContent = 'Copied'
    clearTimeout(timer)
    timer = window.setTimeout(() => { label.textContent = 'Copy' }, 1600)
  })
})

const demo = document.querySelector<HTMLElement>('[data-reader]')
if (demo) {
  const near = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    near.disconnect()
    import('./reader').then(({ reader }) => reader(demo))
  }, { rootMargin: '600px' })
  near.observe(demo)
}

// Opening a case carries its screen across. A key press is a repeated, exact action, so it does not animate.
let carried: HTMLElement | undefined
let keyed = false
addEventListener('click', (e) => {
  const link = (e.target as Element).closest<HTMLAnchorElement>('.case > a, .onward')
  keyed = e.detail === 0
  if (!link) return
  carried?.style.removeProperty('view-transition-name')
  carried = link.querySelector('img') ?? undefined
  carried?.style.setProperty('view-transition-name', 'screen')
  document.documentElement.classList.toggle('leaving', link.matches('.onward'))
}, { capture: true })
addEventListener('pageswap', (e) => { if (keyed) e.viewTransition?.skipTransition() })
addEventListener('pageshow', (e) => {
  if (!e.persisted || !document.documentElement.classList.contains('leaving')) return
  carried?.style.removeProperty('view-transition-name')
  document.documentElement.classList.remove('leaving')
})
