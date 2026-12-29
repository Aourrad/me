import { describe, it, expect } from 'vitest'
import { siteOrigin } from '../shared/site'
import { isHomeContent } from '../shared/homeContent'
import base from '../shared/home-content.json'

describe('siteOrigin', () => {
  it('prend l’adresse saisie', () => {
    expect(siteOrigin('https://exemple.fr', 'http://localhost:3000')).toBe('https://exemple.fr')
  })
  it('retombe sur la requête si l’adresse est absente ou invalide', () => {
    for (const v of [undefined, '', 'exemple.fr', 'javascript:alert(1)']) expect(siteOrigin(v, 'https://req.fr')).toBe('https://req.fr')
  })
})

describe('champ site', () => {
  it('est accepté vide, complet ou absent', () => {
    for (const site of [{}, { url: 'https://exemple.fr:65535', googleVerification: 'abc_DEF-123' }]) expect(isHomeContent({ ...base, site })).toBe(true)
  })
})
