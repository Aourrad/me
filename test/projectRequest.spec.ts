import { describe, it, expect } from 'vitest'
import { emptyDraft, isContactForm, serverErrors, stepOf, STEPS, toPayload, validateStep } from '../shared/projectRequest'

const choice = [{ slug: 'a', label: 'A' }]
const form = { open: true, retentionMonths: 12, legal: null, limits: { name: 5 }, types: choice, stages: choice, budgets: [] }
const complete = () => ({
  ...emptyDraft(), project_types: ['a'], project_stage: 'a', description: 'Une application de suivi',
  customer_type: 'individual', name: 'Camille', email: 'camille@test.local',
})
const fields = (step: number, over = {}) => Object.keys(validateStep(step, { ...complete(), ...over }, {}))

describe('contrat de l’API', () => {
  it('accepte la réponse attendue, avec ou sans budget ni identité légale', () => {
    expect(isContactForm(form)).toBe(true)
    expect(isContactForm({ ...form, budgets: choice, legal: { name: 'N' } })).toBe(true)
    for (const protection of [null, 'turnstile']) expect(isContactForm({ ...form, protection })).toBe(true)
  })
  it('rejette une réponse incomplète ou d’un autre type', () => {
    for (const x of [null, '<html>', [], {}, { ...form, open: 'oui' }, { ...form, types: [] }, { ...form, stages: [{ slug: 1 }] },
      { ...form, limits: { name: '5' } }, { ...form, legal: undefined }, { ...form, protection: 'inconnue' }]) expect(isContactForm(x), JSON.stringify(x)).toBe(false)
  })
})

describe('validation par étape', () => {
  it('laisse passer une saisie complète', () => {
    for (const step of [0, 1, 2]) expect(fields(step)).toEqual([])
  })
  it('signale chaque champ obligatoire', () => {
    expect(Object.keys(validateStep(0, emptyDraft(), {}))).toEqual(['project_types', 'project_stage', 'description'])
    expect(Object.keys(validateStep(1, emptyDraft(), {}))).toEqual([])
    expect(Object.keys(validateStep(2, emptyDraft(), {}))).toEqual(['customer_type', 'name', 'email'])
  })
  it('n’exige un téléphone que pour être rappelé', () => {
    expect(fields(2, { preferred_contact: 'phone' })).toEqual(['phone'])
    expect(fields(2, { preferred_contact: 'phone', phone: '+33 6 00 00 00 00' })).toEqual([])
    expect(fields(2, { phone: 'demain' })).toEqual(['phone'])
  })
  it('accepte une adresse web courte, pas un autre protocole', () => {
    for (const v of ['exemple.fr', 'https://exemple.fr/a?b=1']) expect(fields(1, { existing_url: v }), v).toEqual([])
    for (const v of ['mon site', 'javascript:alert(1)', 'ftp://exemple.fr']) expect(fields(1, { existing_url: v }), v).toEqual(['existing_url'])
  })
  it('applique les bornes publiées par le serveur', () => {
    expect(validateStep(2, complete(), { name: 5 }).name).toContain('5 caractères')
    expect(validateStep(2, complete(), { name: 7 })).toEqual({})
  })
})

describe('envoi', () => {
  it('omet les champs vides et complète l’adresse', () => {
    const p = toPayload({ ...complete(), existing_url: ' exemple.fr ', company: 'Oubliée' })
    expect(p.existing_url).toBe('https://exemple.fr')
    expect(p).not.toHaveProperty('phone')
    expect(p).not.toHaveProperty('company') // saisie avant de se dire particulier
    expect(toPayload({ ...complete(), customer_type: 'professional', company: 'ACME' }).company).toBe('ACME')
  })
  it('ramène une erreur du serveur à son étape', () => {
    expect(serverErrors({ 'project_types.0': ['Choisissez'], 'submission_id': ['x'] })).toEqual({ project_types: 'Choisissez' })
    expect(stepOf(serverErrors({ email: ['x'], description: ['y'] }))).toBe(0)
    expect(stepOf(serverErrors(null))).toBe(-1)
  })
  it('place chaque champ dans une seule étape', () => {
    expect(STEPS.flatMap(s => s.fields).sort()).toEqual(Object.keys(emptyDraft()).sort())
  })
})
