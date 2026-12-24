/** A rule that refuses, then accepts. The drawing is all CSS on data-state; this only moves the state along. */
export function rule(root: HTMLElement) {
  const steps: { say: string; act: string }[] = JSON.parse(root.dataset.steps!)
  const say = root.querySelector('.say')!, act = root.querySelector('.act')!
  act.addEventListener('click', () => {
    const next = (Number(root.dataset.state) + 1) % steps.length
    root.dataset.state = String(next)
    say.textContent = steps[next].say
    act.textContent = steps[next].act
  })
}
