import { describe, expect, it } from 'vitest'
import {
  lienDuDepartementDansLaCartographie,
  lienDuLieuDansLaCartographie,
} from './liens-de-la-cartographie.presenter'

describe('les liens vers la cartographie nationale', () => {
  it('mènent à la fiche d’un lieu par son identifiant', () => {
    expect(
      lienDuLieuDansLaCartographie({
        structureCartographieNationaleId: 'dora__abc',
      }),
    ).toBe(
      'https://cartographie.societenumerique.gouv.fr/cartographie/dora__abc/details',
    )
  })

  it('mènent à un département de sa région', () => {
    expect(
      lienDuDepartementDansLaCartographie({
        region: 'Grand Est',
        departement: 'Marne',
      }),
    ).toBe(
      'https://cartographie.societenumerique.gouv.fr/cartographie/regions/Grand Est/Marne',
    )
  })
})
