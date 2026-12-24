import type { CSSProperties, ReactNode } from 'react'
import images from '../content/images.json'
import type { Case, Screen } from '../content/cases'

interface Cut { w: number; h: number; face: string; widths?: number[]; narrow?: number[]; full?: number[] }
const cut = (src: Screen['src']) => images[src] as Cut
const beside = (src: string, tag: string | number) => src.replace('.webp', `-${tag}.webp`)

export const isPhone = (s: Screen) => cut(s.src).h > cut(s.src).w

/** Where a screen's files are: the one to show, its sizes, and the whole capture for the full-size view. */
export function files(s: Screen) {
  const c = cut(s.src)
  return {
    src: c.widths ? beside(s.src, c.widths[0]) : c.full ? beside(s.src, 'app') : s.src,
    srcSet: c.widths?.map((w) => `${beside(s.src, w)} ${w}w`).join(', '),
    width: c.w, height: c.h, face: c.face,
    narrow: c.narrow && { src: beside(s.src, 'narrow'), width: c.narrow[0], height: c.narrow[1] },
    full: { src: s.src as string, width: c.full?.[0] ?? c.w, height: c.full?.[1] ?? c.h },
  }
}

/** Where the readable 4:3 part of a wide screen stands in for the whole: a phone, or every window without the desktop stage. */
export const PHONE = '(max-width: 43.99rem)', TILES = 'not all and (hover: hover) and (pointer: fine) and (min-width: 68rem)'

export function Picture({ screen, sizes, eager, narrow, alt }: { screen: Screen; sizes: string; eager?: boolean; narrow?: string; alt?: string }) {
  const f = files(screen)
  const img = (
    <img src={f.src} srcSet={f.srcSet} sizes={f.srcSet && sizes} width={f.width} height={f.height} alt={alt ?? screen.name} decoding="async"
      loading={eager ? undefined : 'lazy'} fetchPriority={eager ? 'high' : undefined} />
  )
  return narrow && f.narrow
    ? <picture><source media={narrow} srcSet={f.narrow.src} width={f.narrow.width} height={f.narrow.height} />{img}</picture>
    : img
}

const channel = (v: number) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
const luminance = (hex: string) => [1, 3, 5].reduce((sum, at, i) => sum + channel(parseInt(hex.slice(at, at + 2), 16)) * [0.2126, 0.7152, 0.0722][i], 0)
/** Black or white, whichever reads better on this ground. */
export const inkOn = (hex: string) => (1.05 / (luminance(hex) + 0.05) > (luminance(hex) + 0.05) / 0.05 ? '#ffffff' : '#000000')

type Vars = CSSProperties & Record<`--${string}`, string | number>
export const ground = (c: Case, face?: string): Vars => ({ '--tint': c.tint, '--on': inkOn(c.tint), ...(face && { '--face': face }) })

export const Out = ({ href, className = '', children }: { href: string; className?: string; children: ReactNode }) => (
  <a className={`out ${className}`.trim()} href={href} target="_blank" rel="noreferrer">{children}<span className="sr"> (opens in a new tab)</span></a>
)
