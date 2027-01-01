import { describe, it, expect } from 'vitest'
import { constellations, morphSegment, smoothstep01, starField } from '../app/composables/morph'

describe('smoothstep01', () => {
  it('borne les entrées hors [0,1]', () => {
    expect(smoothstep01(-1)).toBe(0)
    expect(smoothstep01(2)).toBe(1)
  })
  it('vaut 0.5 au milieu et est monotone croissant', () => {
    expect(smoothstep01(0.5)).toBeCloseTo(0.5)
    expect(smoothstep01(0.25)).toBeLessThan(smoothstep01(0.75))
  })
})

describe('morphSegment (4 états, miroir du shader)', () => {
  it('p=0 → premier segment, fraction nulle', () => {
    expect(morphSegment(0, 4)).toEqual({ i: 0, f: 0 })
  })
  it('p=0.5 → segment 1, fraction 0.5 (g = 1.5)', () => {
    const { i, f } = morphSegment(0.5, 4)
    expect(i).toBe(1)
    expect(f).toBeCloseTo(0.5)
  })
  it('p=1 reste sur le dernier segment valide (i+1 existe)', () => {
    expect(morphSegment(1, 4).i).toBe(2)
  })
  it('borne les p négatifs comme p=0', () => {
    expect(morphSegment(-5, 4)).toEqual(morphSegment(0, 4))
  })
  it('ne déborde jamais au-delà du dernier segment', () => {
    expect(morphSegment(2, 4).i).toBe(2)
    expect(morphSegment(1.0001, 4).i).toBe(2)
  })
  it('i reste dans [0, states-2] sur tout le parcours', () => {
    for (let p = 0; p <= 1.0001; p += 0.02) {
      const { i, f } = morphSegment(p, 4)
      expect(i).toBeGreaterThanOrEqual(0)
      expect(i).toBeLessThanOrEqual(2)
      expect(f).toBeGreaterThanOrEqual(0)
      expect(f).toBeLessThanOrEqual(1)
    }
  })
})

describe('constellations (section Projets)', () => {
  const pts = constellations(2400)
  const at = (i: number) => [pts[i * 3]!, pts[i * 3 + 1]!, pts[i * 3 + 2]!] as const
  it('place chaque particule, sans NaN', () => {
    expect(pts.length).toBe(7200)
    expect(pts.every(Number.isFinite)).toBe(true)
  })
  it('laisse libre la bande du titre, quelle que soit la rotation autour de y', () => {
    for (let i = 0; i < 2400; i++) {
      const [, y] = at(i)
      expect(y < -1.5 || y > 10.5).toBe(true)
    }
  })
  it('forme des amas distincts', () => {
    const centres = new Set(Array.from({ length: 2400 }, (_, i) => at(i).map(v => Math.round(v / 8)).join()))
    expect(centres.size).toBeGreaterThanOrEqual(6)
  })
})

describe('starField (étoiles lointaines)', () => {
  it('garde chaque étoile loin de la caméra, dont le point le plus avancé est à z = 20', () => {
    const pts = starField(20000)
    expect(pts.length).toBeGreaterThan(20000)
    expect(pts.length % 3).toBe(0)
    for (let i = 2; i < pts.length; i += 3) expect(pts[i]!).toBeLessThan(-20)
  })
})
