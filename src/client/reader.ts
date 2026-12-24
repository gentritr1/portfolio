/** Read to Feed's reader and book scanner, rebuilt to be used. Loaded only on its own case, when it comes near. */
import style from '../styles/reader.css?inline'

const PAGES = 96
const pages: { page: number; text: [text: string, continued?: true][] }[] = [
  { page: 12, text: [
    ['Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do: once or twice she had peeped into the book her sister was reading, but it had no pictures or conversations in it, “and what is the use of a book,” thought Alice, “without pictures or conversations?”'],
    ['So she was considering in her own mind (as well as she could, for the hot day made her feel very sleepy and stupid), whether the pleasure of making a daisy-chain would be worth the trouble of getting up and picking the daisies,'],
  ] },
  { page: 13, text: [
    ['when suddenly a White Rabbit with pink eyes ran close by her.', true],
    ['There was nothing so very remarkable in that; nor did Alice think it so very much out of the way to hear the Rabbit say to itself, “Oh dear! Oh dear! I shall be late!” But when the Rabbit actually took a watch out of its waistcoat-pocket, and looked at it, and then hurried on, Alice started to her feet,'],
  ] },
  { page: 14, text: [
    ['for it flashed across her mind that she had never before seen a rabbit with either a waistcoat-pocket, or a watch to take out of it, and burning with curiosity, she ran across the field after it.', true],
    ['In another moment down went Alice after it, never once considering how in the world she was to get out again.'],
  ] },
]
const sheet = (i: number) => `<div class="sheet-text">${pages[i].text.map(([t, on]) => `<p${on ? '' : ' class="new"'}>${t}</p>`).join('')}</div>`

/** The bars of an EAN-13 code: guard, six left digits in L/G parity, centre guard, six right digits in R. */
function bars(digits: string) {
  const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011']
  const parity = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'][Number(digits[0])]
  const flip = (code: string) => code.replace(/./g, (bit) => (bit === '1' ? '0' : '1'))
  const left = [...digits.slice(1, 7)].map((d, i) => (parity[i] === 'L' ? L[Number(d)] : [...flip(L[Number(d)])].reverse().join('')))
  const right = [...digits.slice(7)].map((d) => flip(L[Number(d)]))
  const bits = `101${left.join('')}01010${right.join('')}101`
  const guard = (x: number) => x < 3 || (x > 44 && x < 50) || x > 91
  return [...bits.matchAll(/1+/g)].map((run) => `M${run.index} 0h${run[0].length}v${guard(run.index) ? 52 : 46}h-${run[0].length}z`).join('')
}

export function reader(root: HTMLElement) {
  root.innerHTML = `<style>${style}</style>
    <div class="device">
      <p class="chapter">Chapter I · Down the Rabbit-Hole</p>
      <div class="page" role="region" tabindex="0" aria-roledescription="page" aria-keyshortcuts="ArrowLeft ArrowRight"></div>
      <div class="place"><i></i><p aria-live="polite"></p></div>
      <div class="tools">
        <button type="button" data-turn="-1" aria-label="Previous page"><i class="back" aria-hidden="true"></i></button>
        <span role="group" aria-label="Text size"><button type="button" data-size="-1" aria-label="Smaller text">A−</button><button type="button" data-size="1" aria-label="Larger text">A+</button></span>
        <button type="button" data-turn="1" aria-label="Next page"><i class="forth" aria-hidden="true"></i></button>
      </div>
      <p class="streak" role="status"></p>
    </div>
    <section class="scanner" aria-label="Scan a book" data-scan="idle">
      <h3>Scan a book</h3>
      <div class="code"><svg viewBox="-6 0 107 52" preserveAspectRatio="none" aria-hidden="true"><path d="${bars('9780141439761')}"/></svg><p>9 780141 439761</p><i aria-hidden="true"></i></div>
      <div class="found"><i aria-hidden="true"></i><p><b>Alice's Adventures in Wonderland</b><br>Lewis Carroll<br>ISBN 978-0-14-143976-1</p></div>
      <p class="sr" role="status"></p>
      <button type="button" class="act">Scan</button>
    </section>`

  const get = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const page = get('.page'), device = get('.device'), streak = get('.streak')
  let at = 0, size = 1, turns = 0, turning: Animation | undefined

  const off = (selector: string, value: boolean) => get(selector).setAttribute('aria-disabled', String(value))
  const place = () => {
    page.setAttribute('aria-label', `Page ${pages[at].page} of ${PAGES}. Use the left and right arrow keys to turn the page.`)
    get('.place i').style.scale = `${pages[at].page / PAGES} 1`
    get('.place p').textContent = `${pages[at].page} / ${PAGES}`
    off('[data-turn="-1"]', at === 0)
    off('[data-turn="1"]', at === pages.length - 1)
  }
  const settle = () => { page.innerHTML = sheet(at); turning = undefined }

  /** The nearer page slides off the one behind it, or back over it. */
  const turn = (by: number) => {
    const from = at, to = at + by
    if (!pages[to]) return
    // A second turn while one is under way finishes the first at once: input is never dropped.
    turning?.cancel()
    at = to
    place()
    if (++turns === 2) {
      streak.textContent = 'Streak · 7 days'
      streak.classList.add('up')
      setTimeout(() => { streak.classList.remove('up') }, 2200)
    }
    if (still.matches) return settle()
    page.innerHTML = sheet(Math.max(from, to)) + sheet(Math.min(from, to))
    const away = ['none', 'translateX(-101%)']
    const animation = (turning = page.lastElementChild!.animate({ transform: by > 0 ? away : away.reverse() }, { duration: 300, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'both' }))
    animation.onfinish = () => { if (turning === animation) settle() }
  }

  root.addEventListener('click', (e) => {
    const target = e.target as Element
    const button = target.closest<HTMLElement>('[data-turn], [data-size]')
    if (button?.dataset.turn) turn(Number(button.dataset.turn))
    else if (button) {
      size = Math.max(0, Math.min(2, size + Number(button.dataset.size)))
      device.style.setProperty('--size', String([0.88, 1, 1.14][size]))
      off('[data-size="-1"]', size === 0)
      off('[data-size="1"]', size === 2)
    } else if (target.closest('.page')) {
      const { left, width } = page.getBoundingClientRect()
      turn((e as MouseEvent).clientX - left < width / 2 ? -1 : 1)
    }
  })
  page.addEventListener('keydown', (e) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (by) { e.preventDefault(); turn(by) }
  })

  const scanner = get('.scanner'), act = get('.scanner .act'), said = get('.scanner [role=status]')
  act.addEventListener('click', () => {
    const state = scanner.dataset.scan
    if (state === 'idle') {
      scanner.dataset.scan = 'reading'
      act.textContent = 'Reading'
      setTimeout(() => {
        scanner.dataset.scan = 'found'
        said.textContent = 'Found by ISBN'
        act.textContent = 'Add to shelf'
        act.setAttribute('aria-pressed', 'false')
      }, 600)
    } else if (state === 'found') {
      const shelved = act.getAttribute('aria-pressed') !== 'true'
      act.setAttribute('aria-pressed', String(shelved))
      act.textContent = shelved ? 'On shelf' : 'Add to shelf'
    }
  })

  settle()
  place()
}
