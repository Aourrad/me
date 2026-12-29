import { describe, expect, it } from 'vitest'
import { BEATS, methodState } from '../app/utils/method'

describe('methodState', () => {
  it('change de temps à chaque seuil, un seul à la fois', () => {
    for (let k = 1; k < BEATS; k++) {
      expect(methodState(k / BEATS - 0.001).beat).toBe(k)
      expect(methodState(k / BEATS).beat).toBe(k + 1)
      expect(methodState(k / BEATS + 0.001).beat).toBe(k + 1)
    }
  })
  it('reste borné aux extrémités', () => {
    expect(methodState(0)).toEqual({ beat: 1, step: 0 })
    expect(methodState(1)).toEqual({ beat: BEATS, step: 2 })
  })
  it('relie les temps aux trois étapes du contenu', () => {
    expect(Array.from({ length: BEATS }, (_, i) => methodState((i + 0.5) / BEATS).step)).toEqual([0, 1, 1, 1, 1, 2])
  })
})
