import { describe, expect, it } from 'vitest'
import {
  mesureDeLAjout,
  mesureDeLaModification,
  mesureDeLaVisibilite,
} from './mesures-des-lieux.presenter'

describe('mesures des lieux d’activité', () => {
  it('mesure les lieux ajoutés par leur provenance et leur nombre', () => {
    expect(mesureDeLAjout({ provenance: 'existing', nombre: 2 })).toStrictEqual(
      {
        categorie: 'Locations',
        action: 'location_added',
        nom: 'existing',
        valeur: 2,
      },
    )
  })

  it('mesure la modification d’une fiche par sa section', () => {
    expect(mesureDeLaModification('InformationsPratiques')).toStrictEqual({
      categorie: 'Locations',
      action: 'location_updated',
      nom: 'InformationsPratiques',
    })
  })

  it.each<[string, boolean, string]>([
    ['un lieu rendu visible', true, 'visible'],
    ['un lieu masqué', false, 'hidden'],
  ])('mesure la visibilité sur la cartographie : %s', (_, visible, nom) => {
    expect(mesureDeLaVisibilite(visible)).toStrictEqual({
      categorie: 'Locations',
      action: 'visibility_set',
      nom,
    })
  })
})
