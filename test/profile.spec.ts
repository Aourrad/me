import { describe, it, expect } from 'vitest'
import { profile } from '../app/utils/profile'

describe('référencement de l’accueil', () => {
  it('tient dans un résultat de recherche et parle au grand public', () => {
    expect(profile.seoTitle.length).toBeLessThanOrEqual(60)
    expect(profile.seoDescription.length).toBeLessThanOrEqual(160)
    expect(profile.seoTitle + profile.seoDescription).not.toMatch(/full stack|devops|architecture logicielle/i)
    for (const word of ['Particulier', 'indépendant', 'projet personnel']) expect(profile.seoDescription).toContain(word)
  })
})
