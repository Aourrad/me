import { describe, it, expect } from 'vitest'
import { stackTool } from '../app/utils/stack'

const NAMES = ['VUE / NUXT', 'LARAVEL / NODE.JS', 'KEYCLOAK', 'DOCKER / KUBERNETES', 'GITLAB CI/CD', 'ANSIBLE / TERRAFORM']

describe('stackTool', () => {
  it('reconnaît chaque outil du contenu embarqué', () => {
    expect(NAMES.map(n => stackTool(n).id)).toEqual(['front', 'back', 'auth', 'container', 'ci', 'infra'])
  })
  it('relie les outils dans les deux sens', () => {
    for (const a of NAMES.map(stackTool)) for (const id of a.with)
      expect(NAMES.map(stackTool).find(t => t.id === id)!.with).toContain(a.id)
  })
  it('donne une icône neutre et aucun lien à un outil inconnu', () => {
    expect(stackTool('FIGMA')).toMatchObject({ id: 'other', with: [] })
    expect(stackTool('FIGMA').icon).toBeTruthy()
  })
})
