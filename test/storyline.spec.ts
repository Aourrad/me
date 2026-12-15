import { describe, it, expect } from 'vitest'
import { sectionProgress, storyProgress, STORY } from '../app/composables/storyline'

describe('sectionProgress', () => {
  const tops = [0, 900, 1800, 2700, 5220, 6000]
  it('vaut l’index de section à son haut', () => {
    tops.forEach((t, i) => expect(sectionProgress(t, tops)).toBe(i))
  })
  it('interpole entre deux hauts', () => {
    expect(sectionProgress(450, tops)).toBeCloseTo(0.5)
    expect(sectionProgress(2700 + 1260, tops)).toBeCloseTo(3.5) // section haute (épinglée)
  })
  it('borne avant le début et après la fin', () => {
    expect(sectionProgress(-100, tops)).toBe(0)
    expect(sectionProgress(99999, tops)).toBe(5)
  })
  it('supporte deux hauts confondus (fin de page atteinte)', () => {
    expect(sectionProgress(6000, [0, 900, 6000, 6000])).toBe(3)
    expect(Number.isFinite(sectionProgress(5999, [0, 900, 6000, 6000]))).toBe(true)
  })
})

describe('storyProgress', () => {
  it('pose les formes aux sections prévues', () => {
    expect(storyProgress(0)).toBe(0) // nuage
    expect(storyProgress(1)).toBeCloseTo(1 / 3) // sphère (À propos)
    expect(storyProgress(2)).toBeCloseTo(1 / 3) // sphère (Projets)
    expect(storyProgress(3.6)).toBeCloseTo(2 / 3) // grille (fin de Méthode)
    expect(storyProgress(4)).toBe(1) // tore (Stack)
  })
  it('reste dans [0,1], monotone, et borné hors table', () => {
    let prev = -1
    for (let s = -1; s <= 6; s += 0.05) {
      const p = storyProgress(s)
      expect(p).toBeGreaterThanOrEqual(0)
      expect(p).toBeLessThanOrEqual(1)
      expect(p).toBeGreaterThanOrEqual(prev - 1e-9)
      prev = p
    }
  })
  it('la table est triée par s croissant', () => {
    for (let i = 1; i < STORY.length; i++) expect(STORY[i]![0]).toBeGreaterThan(STORY[i - 1]![0])
  })
})
