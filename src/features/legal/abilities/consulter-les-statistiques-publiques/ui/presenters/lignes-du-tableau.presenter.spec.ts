import { describe, expect, it } from 'vitest'
import { lignesDuTableau } from './lignes-du-tableau.presenter'

describe('lignes du tableau des données du graphique', () => {
  it('donne une ligne par mois, avec une valeur par série dans l’ordre des séries', () => {
    expect(
      lignesDuTableau(
        [{ mois: 'Janv.', conseillers: 60, mediateurs: 30 }],
        ['mediateurs', 'conseillers'],
      ),
    ).toEqual([{ libelle: 'Janv.', valeurs: [30, 60] }])
  })

  it('compte zéro pour une série absente du mois', () => {
    expect(lignesDuTableau([{ mois: 'Févr.' }], ['mediateurs'])).toEqual([
      { libelle: 'Févr.', valeurs: [0] },
    ])
  })
})
