import { describe, expect, it } from 'vitest'
import {
  hrefDAjoutALEquipe,
  hrefDeLaFusion,
  hrefDeLUtilisateur,
  hrefDuCompteAFusionner,
} from './liens.presenter'

describe('liens', () => {
  it('mène à l’utilisateur en administration', () => {
    expect(hrefDeLUtilisateur('u1')).toBe('/administration/utilisateurs/u1')
  })

  it('mène à la fusion de l’utilisateur', () => {
    expect(hrefDeLaFusion('u1')).toBe('/administration/utilisateurs/u1/merge')
  })

  it('mène au compte à fusionner', () => {
    expect(hrefDuCompteAFusionner('u1', 'u2')).toBe(
      '/administration/utilisateurs/u1/merge/u2',
    )
  })

  it('mène à l’ajout à l’équipe coordonnée', () => {
    expect(hrefDAjoutALEquipe('u1')).toBe(
      '/administration/utilisateurs/u1/equipe-coordonnee/ajouter',
    )
  })
})
