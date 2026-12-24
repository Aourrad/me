import { readFileSync } from 'node:fs'
import { describe, it, expect } from 'vitest'
import { AMPLITUDE, STAGGER, DAMPING, DURATION, EASING, JUMP, LENIS, SNAP_WINDOW, damp, followProgress, jumpDuration } from '../app/utils/motion'

const RATES = [30, 60, 90, 120, 144]

/** Valeur après `seconds` d'amortissement vers 1, à `fps` images par seconde. */
function run(fps: number, seconds: number, lambda: number): number {
  let v = 0
  for (let i = 0; i < Math.round(seconds * fps); i++) v = damp(v, 1, lambda, 1 / fps)
  return v
}

describe('damp', () => {
  it('donne le même état au même instant de 30 à 144 img/s', () => {
    for (const lambda of [DAMPING.scene, DAMPING.climate, DAMPING.pointer, DAMPING.shift]) {
      const ref = run(60, 0.5, lambda)
      for (const fps of RATES) expect(run(fps, 0.5, lambda)).toBeCloseTo(ref, 6)
    }
  })
  it('ne bouge pas à dt nul et ne dépasse jamais la cible', () => {
    expect(damp(3, 10, 14, 0)).toBe(3)
    expect(damp(0, 1, 14, 10)).toBeLessThanOrEqual(1)
  })
})

describe('jumpDuration', () => {
  it('suit la racine de la distance en hauteurs d’écran', () => {
    expect(jumpDuration(900, 900)).toBeCloseTo(0.7)
    expect(jumpDuration(3600, 900)).toBeCloseTo(1.02)
    expect(jumpDuration(-3600, 900)).toBeCloseTo(1.02)
  })
  it('est bornée', () => {
    expect(jumpDuration(0, 900)).toBe(JUMP.min)
    expect(jumpDuration(1e7, 900)).toBe(JUMP.max)
  })
})

describe('chaîne molette → image (FR-002)', () => {
  it.each(RATES)('atteint 95 %% en moins de 450 ms à %i img/s', (fps) => {
    let lenis = 0, scene = 0, frames = 0
    while (scene < 0.95) {
      lenis = damp(lenis, 1, LENIS.lerp * 60, 1 / fps) // formule de Lenis 1.3
      scene = damp(scene, lenis, DAMPING.scene, 1 / fps)
      frames++
    }
    expect((frames / fps) * 1000).toBeLessThan(450)
  })
})

describe('followProgress (retour d’article)', () => {
  it('se cale sans lissage au montage : une position restaurée ne rejoue pas les formes', () => {
    expect(followProgress(0, 0.8, 0, 1 / 60)).toBe(0.8)
    expect(followProgress(0, 0.8, SNAP_WINDOW - 0.1, 1 / 60)).toBe(0.8)
  })
  it('amortit ensuite', () => {
    expect(followProgress(0, 0.8, SNAP_WINDOW + 0.1, 1 / 60)).toBe(damp(0, 0.8, DAMPING.scene, 1 / 60))
  })
})

describe('jetons CSS', () => {
  it('recopient les valeurs de motion.ts', () => {
    const css = readFileSync(new URL('../app/assets/css/main.css', import.meta.url), 'utf8')
    for (const [name, v] of Object.entries(DURATION)) expect(css).toContain(`--dur-${name}: ${v}s;`)
    expect(css).toContain(`--ease-out: ${EASING.out};`)
    expect(css).toContain(`--ease-in: ${EASING.in};`)
  })
})

it('cascade et zoom : CSS = TS', () => {
  const css = readFileSync(new URL('../app/assets/css/main.css', import.meta.url), 'utf8')
  expect(css).toContain(`--stagger-cards: ${STAGGER.cards}s; --zoom: ${AMPLITUDE.zoom};`)
})
