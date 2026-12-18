import { describe, expect, it } from 'vitest'
import { CreerActiviteDepuisRdvValidation } from './creer-activite-depuis-rdv.validation'

describe('validation de la création d’une activité depuis un rendez-vous', () => {
  it('accepte l’identifiant d’un rendez-vous', () => {
    expect(
      CreerActiviteDepuisRdvValidation.safeParse({ rdvId: 1234 }).success,
    ).toBe(true)
  })

  it('refuse un identifiant de rendez-vous négatif', () => {
    expect(
      CreerActiviteDepuisRdvValidation.safeParse({ rdvId: -1 }).success,
    ).toBe(false)
  })
})
