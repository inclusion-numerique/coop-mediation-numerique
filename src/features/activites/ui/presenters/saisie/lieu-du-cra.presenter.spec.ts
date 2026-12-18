import { describe, expect, it } from 'vitest'
import { lieuDuCra, lieuLePlusUtilise } from './lieu-du-cra.presenter'

const mediatheque = {
  id: 'd0000000-0000-4000-8000-000000000001',
  nom: 'Médiathèque',
  lePlusUtilise: false,
}

describe('lieu de la saisie', () => {
  it('écrit l’adresse sur une ligne', () => {
    expect(
      lieuDuCra({
        ...mediatheque,
        adresse: {
          voie: '1 rue de la Paix',
          code_postal: '69001',
          commune: 'Lyon',
        },
      }).adresse,
    ).toBe('1 rue de la Paix, 69001 Lyon')
  })

  it('laisse vide une adresse inconnue', () => {
    expect(lieuDuCra({ ...mediatheque, adresse: null })).toEqual({
      ...mediatheque,
      adresse: '',
    })
  })

  it('trouve le lieu le plus utilisé', () => {
    expect(
      lieuLePlusUtilise([
        { ...mediatheque, adresse: '' },
        { ...mediatheque, id: 'autre', adresse: '', lePlusUtilise: true },
      ])?.id,
    ).toBe('autre')
  })
})
