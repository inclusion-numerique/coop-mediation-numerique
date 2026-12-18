import { describe, expect, it } from 'vitest'
import {
  hrefDeConnexion,
  hrefDeLEquipe,
  hrefDeLEquipeDuCoordinateurEnAdministration,
  hrefDeLExportDeLEquipe,
  hrefDuCoordinateurEnAdministration,
} from './liens.presenter'

describe('liens', () => {
  it('mène à l’équipe du coordinateur', () => {
    expect(hrefDeLEquipe('c1')).toBe('/coop/mes-equipes/c1')
  })

  it('mène à l’export de l’équipe', () => {
    expect(hrefDeLExportDeLEquipe('c1')).toBe('/coop/mes-equipes/c1/export')
  })

  it('mène au coordinateur en administration', () => {
    expect(hrefDuCoordinateurEnAdministration('u1')).toBe(
      '/administration/utilisateurs/u1',
    )
  })

  it('mène à l’équipe du coordinateur en administration', () => {
    expect(hrefDeLEquipeDuCoordinateurEnAdministration('u1')).toBe(
      '/administration/utilisateurs/u1#coordinateur',
    )
  })

  it('encode la page à retrouver après la connexion', () => {
    expect(hrefDeConnexion('/coop/mes-equipes?invitation=a b')).toBe(
      '/connexion?suivant=%2Fcoop%2Fmes-equipes%3Finvitation%3Da%20b',
    )
  })
})
