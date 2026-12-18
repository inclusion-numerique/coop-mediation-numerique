import { describe, expect, it } from 'vitest'
import { MettreAJourStatutRdvValidation } from './mettre-a-jour-statut-rdv.validation'

describe('validation de la mise à jour du statut d’un rendez-vous', () => {
  it('accepte un statut que l’agent peut donner', () => {
    expect(
      MettreAJourStatutRdvValidation.safeParse({ rdvId: 1234, statut: 'seen' })
        .success,
    ).toBe(true)
  })

  it('refuse de rendre un rendez-vous à venir', () => {
    expect(
      MettreAJourStatutRdvValidation.safeParse({
        rdvId: 1234,
        statut: 'unknown',
      }).success,
    ).toBe(false)
  })
})
