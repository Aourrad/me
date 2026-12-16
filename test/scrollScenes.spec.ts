import { describe, expect, it } from 'vitest'
import { runScrollScenes, sceneProgress, type ScrollScene } from '../app/composables/scrollScenes'

const box = (top: number, height: number) => ({ getBoundingClientRect: () => ({ top, height, bottom: top + height }) }) as unknown as Element

describe('sceneProgress', () => {
  it('va de 0 (haut de section en haut d’écran) à 1 (bas de section en bas d’écran)', () => {
    expect(sceneProgress(0, 3000, 1000)).toBe(0)
    expect(sceneProgress(-1000, 3000, 1000)).toBe(0.5)
    expect(sceneProgress(-2000, 3000, 1000)).toBe(1)
    expect(sceneProgress(500, 3000, 1000)).toBe(0)
    expect(sceneProgress(-9000, 3000, 1000)).toBe(1)
  })
  it('section d’un écran : progresse sur la hauteur d’écran, jamais NaN', () => {
    expect(sceneProgress(-500, 1000, 1000)).toBe(0.5)
    expect(sceneProgress(0, 0, 0)).toBe(0)
  })
})

describe('runScrollScenes', () => {
  it('met à jour une scène visible, une dernière fois à sa sortie, puis plus du tout', () => {
    const calls: number[] = []
    const el = { r: { top: 0, height: 2000, bottom: 2000 }, getBoundingClientRect() { return this.r } }
    const s: ScrollScene = { el: el as unknown as Element, fn: p => calls.push(p), vis: true }

    runScrollScenes([s], 1000) // visible
    el.r = { top: -5000, height: 2000, bottom: -3000 } // saut loin au-dessous
    runScrollScenes([s], 1000) // dernière mise à jour : état final
    runScrollScenes([s], 1000) // hors écran : rien
    expect(calls).toEqual([0, 1])
    expect(s.vis).toBe(false)
  })
  it('une scène hors écran dès l’inscription reçoit son état initial une fois', () => {
    const calls: number[] = []
    const s: ScrollScene = { el: box(4000, 1000), fn: p => calls.push(p), vis: true }
    runScrollScenes([s], 1000)
    runScrollScenes([s], 1000)
    expect(calls).toEqual([0])
  })
})
