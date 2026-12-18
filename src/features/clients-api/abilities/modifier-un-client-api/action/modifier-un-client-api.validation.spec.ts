import { describe, expect, it } from 'vitest'
import { ModifierUnClientApiValidation } from './modifier-un-client-api.validation'

const saisie = {
  clientApiId: 'a1b2c3d4-0000-4000-8000-000000000001',
  nom: 'Tableau de bord ANCT',
  debut: '2026-01-01',
  fin: '2026-12-31',
  portees: ['Activites'],
}

describe('validation de la modification d’un client API', () => {
  it('accepte les champs du client et son identifiant', () => {
    expect(ModifierUnClientApiValidation.safeParse(saisie).success).toBe(true)
  })

  it('refuse un identifiant qui n’est pas un UUID', () => {
    expect(
      ModifierUnClientApiValidation.safeParse({ ...saisie, clientApiId: '1' })
        .success,
    ).toBe(false)
  })

  it('refuse une fin de validité avant son début', () => {
    expect(
      ModifierUnClientApiValidation.safeParse({ ...saisie, fin: '2025-12-31' })
        .success,
    ).toBe(false)
  })
})
