import { describe, it, expect } from 'vitest'
import { initialQuality, nextQuality, TIERS, type Quality } from '../app/utils/motion'

const run = (q: Quality, fps: number[]) => fps.reduce(nextQuality, q)

describe('paliers de qualité', () => {
  it('trois paliers de résolution', () => expect(TIERS).toEqual([1, 0.75, 0.5]))
  it('descend après trois fenêtres sous 45, pas avant', () => {
    expect(run(initialQuality, [30, 30]).tier).toBe(0)
    expect(run(initialQuality, [30, 30, 30]).tier).toBe(1)
  })
  it('la zone 45-55 remet les compteurs à zéro (hystérésis)', () => {
    expect(run(initialQuality, [30, 30, 50, 30, 30]).tier).toBe(0)
  })
  it('garde un palier qui fait monter la cadence, puis peut descendre encore', () => {
    const q = run(initialQuality, [30, 30, 30, 40, 40, 40, 40, 40, 40])
    expect(q.tier).toBe(2)
  })
  it('annule un palier sans effet et n’y revient pas', () => {
    const q = run(initialQuality, [30, 30, 30, 30, 30, 30])
    expect(q.tier).toBe(0)
    expect(run(q, [30, 30, 30, 30, 30, 30]).tier).toBe(0)
  })
  it('remonte après six fenêtres au-dessus de 55', () => {
    const low = run(initialQuality, [30, 30, 30, 50, 50, 50])
    expect(low.tier).toBe(1)
    expect(run(low, [60, 60, 60, 60, 60]).tier).toBe(1)
    expect(run(low, [60, 60, 60, 60, 60, 60]).tier).toBe(0)
  })
})

describe('palier sans effet et réseau neuronal', () => {
  it('coupe le réseau quand la résolution n’y change rien', () => {
    expect(initialQuality.lite).toBe(false)
    expect(run(initialQuality, [30, 30, 30, 30, 30, 30]).lite).toBe(true)
  })
  it('le garde tant qu’un palier fait gagner des images', () => {
    expect(run(initialQuality, [30, 30, 30, 50, 50, 50]).lite).toBe(false)
  })
})
