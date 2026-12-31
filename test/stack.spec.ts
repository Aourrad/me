import { describe, it, expect } from 'vitest'
import { stackTool } from '../app/utils/stack'
import home from '../shared/home-content.json'


describe('stackTool', () => {
  it('reconnaît chaque outil du contenu embarqué', () => {
    expect(home.stack.items.map(t => stackTool(t.k).id)).toEqual(['front', 'back', 'system', 'ci', 'container', 'infra', 'auth', 'edge'])
    expect(home.stack.items.every(t => t.plain)).toBe(true)
  })
  it('donne une icône neutre à un outil inconnu', () => {
    expect(stackTool('FIGMA')).toMatchObject({ id: 'other' })
    expect(stackTool('FIGMA').icon).toBeTruthy()
  })
})
