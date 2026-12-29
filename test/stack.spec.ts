import { describe, it, expect } from 'vitest'
import { stackTool } from '../app/utils/stack'

const NAMES = ['VUE / NUXT', 'LARAVEL / NODE.JS', 'KEYCLOAK', 'DOCKER / KUBERNETES', 'GITLAB CI/CD', 'ANSIBLE / TERRAFORM']

describe('stackTool', () => {
  it('reconnaît chaque outil du contenu embarqué', () => {
    expect(NAMES.map(n => stackTool(n).id)).toEqual(['front', 'back', 'auth', 'container', 'ci', 'infra'])
  })
  it('donne une icône neutre à un outil inconnu', () => {
    expect(stackTool('FIGMA')).toMatchObject({ id: 'other' })
    expect(stackTool('FIGMA').icon).toBeTruthy()
  })
})
