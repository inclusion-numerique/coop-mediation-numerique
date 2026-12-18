import { describe, expect, it } from 'vitest'
import {
  mesureDeLaFusion,
  mesuresDeLImport,
} from './mesures-des-beneficiaires.presenter'

describe('mesures des bénéficiaires', () => {
  it('mesure un import par son nombre de lignes et de lignes refusées', () => {
    expect(mesuresDeLImport({ lignes: 120, refusees: 3 })).toStrictEqual([
      { categorie: 'Beneficiaries', action: 'import_rows', valeur: 120 },
      { categorie: 'Beneficiaries', action: 'import_rejected_rows', valeur: 3 },
    ])
  })

  it('mesure les doublons fusionnés par leur nombre', () => {
    expect(mesureDeLaFusion(4)).toStrictEqual({
      categorie: 'Beneficiaries',
      action: 'duplicates_merged',
      valeur: 4,
    })
  })
})
