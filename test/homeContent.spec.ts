import { readFileSync } from 'node:fs'
import { describe, it, expect } from 'vitest'
import { isHomeContent, applyVariant, type InvalidVariant } from '../shared/homeContent'
import valid from '../shared/home-content.json'
import variants from '../shared/home-content.invalid.json'
import validVariants from '../shared/home-content.valid.json'

describe('isHomeContent', () => {
  it('accepte la fixture valide', () => {
    expect(isHomeContent(valid)).toBe(true)
  })

  it.each((validVariants as InvalidVariant[]).map(v => [v.name, v] as const))('accepte : %s', (_, v) => {
    expect(isHomeContent(applyVariant(valid, v))).toBe(true)
  })

  it('ignore les clés inconnues', () => {
    expect(isHomeContent({ ...valid, extra: 1, about: { ...valid.about, x: null } })).toBe(true)
  })

  it('accepte un img local et un href ancre ou https', () => {
    const c = applyVariant(applyVariant(valid, { name: '', path: 'projets.items.0.img', value: '/img/a.png' }),
      { name: '', path: 'projets.items.1.href', value: 'https://exemple.fr' })
    expect(isHomeContent(c)).toBe(true)
  })

  it('rejette les non-objets', () => {
    for (const x of [null, undefined, 1, 'x', []]) expect(isHomeContent(x)).toBe(false)
  })

  it.each((variants as InvalidVariant[]).map(v => [v.name, v] as const))('rejette : %s', (_, v) => {
    expect(isHomeContent(applyVariant(valid, v))).toBe(false)
  })
})

describe('applyVariant', () => {
  it('ne modifie pas la fixture source', () => {
    const before = JSON.stringify(valid)
    applyVariant(valid, { name: '', path: 'about', value: '__delete__' })
    expect(JSON.stringify(valid)).toBe(before)
  })
})

// Le build API (contexte ./backend) ne voit pas shared/ : les copies doivent rester identiques.
describe('copies backend', () => {
  it.each(['home-content.json', 'home-content.valid.json', 'home-content.invalid.json'])('%s identique', (f) => {
    expect(readFileSync(`backend/database/data/${f}`, 'utf8')).toBe(readFileSync(`shared/${f}`, 'utf8'))
  })
})
