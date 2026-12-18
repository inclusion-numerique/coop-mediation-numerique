import { describe, expect, it } from 'vitest'
import { AfficherRdvsDansActivitesValidation } from './afficher-rdvs-dans-activites.validation'

describe('validation de l’affichage des rendez-vous dans les activités', () => {
  it('accepte un choix d’affichage', () => {
    expect(
      AfficherRdvsDansActivitesValidation.safeParse({ afficher: true }).success,
    ).toBe(true)
  })

  it('refuse une demande sans choix', () => {
    expect(AfficherRdvsDansActivitesValidation.safeParse({}).success).toBe(
      false,
    )
  })
})
