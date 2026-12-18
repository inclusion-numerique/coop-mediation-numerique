import { describe, expect, it } from 'vitest'
import {
  lieuxAFusionnerAffiches,
  nomDuLieuAFusionner,
} from './lieu-a-fusionner.presenter'

describe('les lieux proposés à la fusion', () => {
  it('nomment un lieu en casse de titre', () => {
    expect(nomDuLieuAFusionner('MAISON FRANCE SERVICES')).toBe(
      'Maison France Services',
    )
  })

  it('présentent nom, adresse et commune en casse de titre', () => {
    expect(
      lieuxAFusionnerAffiches({
        total: 1,
        structures: [
          {
            id: 'lieu-1',
            nom: 'MAISON FRANCE SERVICES',
            adresse: '12 QUAI DU PORT',
            commune: 'ROCHEFORT',
          },
        ],
      }),
    ).toEqual({
      total: 1,
      structures: [
        {
          id: 'lieu-1',
          nom: 'Maison France Services',
          adresse: '12 Quai du Port',
          commune: 'Rochefort',
        },
      ],
    })
  })

  it('ne met pas de majuscule là où le nom et l’adresse n’en ont pas', () => {
    expect(
      lieuxAFusionnerAffiches({
        structures: [
          { nom: 'la MAISON du port', adresse: 'quai DU PORT', commune: 'X' },
        ],
      }).structures,
    ).toMatchObject([{ nom: 'la Maison du port', adresse: 'quai du Port' }])
  })
})
