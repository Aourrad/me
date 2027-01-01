import { describe, expect, it } from 'vitest'
import { parseOrigin } from '../app/utils/homeOrigin'

describe('parseOrigin', () => {
  it('relit une origine complète ou sans déclencheur', () => {
    const o = { section: 'projets', ratio: 0.4, trigger: { sel: 'a[href="/projets/x"]', n: 0 } }
    expect(parseOrigin(JSON.stringify(o))).toEqual(o)
    expect(parseOrigin('{"section":"ia","ratio":-0.1,"trigger":{"sel":3}}')).toEqual({ section: 'ia', ratio: -0.1, trigger: null })
  })
  it('refuse ce qui est absent, illisible ou incomplet', () => {
    for (const raw of [null, '', '{', '3', '{"section":"ia"}', '{"section":4,"ratio":1}', '{"section":"ia","ratio":null}']) expect(parseOrigin(raw)).toBeNull()
  })
})
