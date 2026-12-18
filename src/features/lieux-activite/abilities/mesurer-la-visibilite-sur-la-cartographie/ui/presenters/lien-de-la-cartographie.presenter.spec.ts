import { describe, expect, it } from 'vitest'
import { CodeDepartement } from '@/libraries/insee'
import { lienDeLaCartographie } from './lien-de-la-cartographie.presenter'

describe('le lien vers la cartographie nationale', () => {
  it('mène au département quand la cartographie le connaît', () => {
    expect(lienDeLaCartographie(CodeDepartement('17'))).toBe(
      'https://cartographie.societenumerique.gouv.fr/cartographie/regions/Nouvelle-Aquitaine/Charente-Maritime',
    )
  })

  it('mène à la carte nationale pour un département qu’elle ne connaît pas', () => {
    expect(lienDeLaCartographie(CodeDepartement('975'))).toBe(
      'https://cartographie.societenumerique.gouv.fr/cartographie',
    )
  })
})
