import { describe, expect, it } from 'vitest'
import {
  type BilanModele,
  bilanSynchronisationVide,
  bilanVide,
  changementsTotaux,
  cumulerBilans,
  derive,
  deriveDuModele,
  deriveTotale,
  type ModeleSynchronise,
  totalChezRdv,
} from './bilan-synchronisation'

const bilan = (surcharge: Partial<BilanModele> = {}): BilanModele => ({
  ...bilanVide,
  ...surcharge,
})

describe('derive', () => {
  it('ne compte rien quand rien n’a changé', () => {
    expect(derive(bilan({ noop: 42 }), true)).toBe(0)
  })

  it('ne compte pas ce qui a été importé d’une organisation nouvellement rattachée', () => {
    expect(derive(bilan({ created: 5, importes: 3 }), true)).toBe(2)
  })

  it('ne compte pas les lignes ignorées', () => {
    expect(derive(bilan({ ignored: 7 }), true)).toBe(0)
  })

  it('additionne créations, mises à jour et suppressions', () => {
    expect(
      derive(bilan({ created: 2, updated: 3, deleted: 1, noop: 99 }), true),
    ).toBe(6)
  })
})

describe('deriveTotale', () => {
  it('est nulle sur un bilan vide', () => {
    expect(deriveTotale(bilanSynchronisationVide)).toBe(0)
  })

  it('cumule la dérive de tous les modèles', () => {
    const total = deriveTotale({
      ...bilanSynchronisationVide,
      rdvs: bilan({ created: 2 }),
      organisations: bilan({ updated: 1 }),
      lieux: bilan({ deleted: 3, noop: 10 }),
    })

    expect(total).toBe(6)
  })
})

describe('deriveDuModele', () => {
  it.each<readonly [ModeleSynchronise, number]>([
    ['rdvs', 4],
    ['organisations', 4],
    ['webhooks', 4],
    ['users', 4],
    ['lieux', 4],
    ['motifs', 0],
  ])(
    'compte ou non les suppressions de %s comme un écart',
    (modele, attendu) => {
      expect(
        deriveDuModele(modele, {
          ...bilanSynchronisationVide,
          [modele]: bilan({ deleted: 4 }),
        }),
      ).toBe(attendu)
    },
  )
})

describe('cumulerBilans', () => {
  it('additionne terme à terme', () => {
    expect(
      cumulerBilans(
        bilan({
          noop: 1,
          created: 2,
          updated: 3,
          deleted: 4,
          ignored: 5,
          importes: 6,
        }),
        bilan({
          noop: 10,
          created: 20,
          updated: 30,
          deleted: 40,
          ignored: 50,
          importes: 60,
        }),
      ),
    ).toEqual({
      noop: 11,
      created: 22,
      updated: 33,
      deleted: 44,
      ignored: 55,
      importes: 66,
    })
  })
})

describe('totalChezRdv', () => {
  it('compte ce que RDV Service Public contient à la fin de la passe, sans ce qu’elle a supprimé', () => {
    expect(
      totalChezRdv(
        bilan({ noop: 1, created: 2, updated: 3, ignored: 4, deleted: 50 }),
      ),
    ).toBe(10)
  })
})

describe('changementsTotaux', () => {
  it('cumule créations, mises à jour et suppressions de tous les modèles, motifs compris', () => {
    expect(
      changementsTotaux({
        ...bilanSynchronisationVide,
        rdvs: bilan({ created: 2, noop: 9, ignored: 9 }),
        organisations: bilan({ updated: 1 }),
        motifs: bilan({ deleted: 3 }),
      }),
    ).toBe(6)
  })
})
