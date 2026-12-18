import { describe, expect, it } from 'vitest'
import { PrendreRendezVousValidation } from './prendre-rendez-vous.validation'

describe('validation de la prise de rendez-vous', () => {
  it('accepte l’identifiant d’un bénéficiaire', () => {
    expect(
      PrendreRendezVousValidation.safeParse({
        beneficiaireId: 'a0000000-0000-4000-8000-000000000001',
      }).success,
    ).toBe(true)
  })

  it('refuse un identifiant de bénéficiaire vide', () => {
    expect(
      PrendreRendezVousValidation.safeParse({ beneficiaireId: '' }).success,
    ).toBe(false)
  })
})
