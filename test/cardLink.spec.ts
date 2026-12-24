import { describe, expect, it } from 'vitest'
import { isCardLink } from '../app/utils/cardLink'

const exists = (path: string) => ['/', '/parcours', '/articles'].includes(path)

describe('isCardLink', () => {
  it.each([
    ['https://github.com/Aourrad/me', true],
    ['#contact', true],
    ['#projets', false],
    ['/#projets', false],
    ['/parcours', true],
    ['/articles?page=2#haut', true],
    ['/projets/identite', false],
  ])('%s → %s', (href, expected) => {
    expect(isCardLink(href, exists)).toBe(expected)
  })
})
