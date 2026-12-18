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

  it('laisse vide le libellé d’une ligne sans mois', () => {
    expect(lignesDuTableau([{ mediateurs: 4 }], ['mediateurs'])).toEqual([
      { libelle: '', valeurs: [4] },
    ])
  })

  it('compte zéro pour une valeur qui n’est pas un nombre', () => {
    expect(
      lignesDuTableau(
        [{ mois: 'Mars', mediateurs: 'beaucoup' }],
        ['mediateurs'],
      ),
    ).toEqual([{ libelle: 'Mars', valeurs: [0] }])
  })
})
