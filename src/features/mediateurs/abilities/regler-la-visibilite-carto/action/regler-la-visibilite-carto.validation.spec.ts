import { describe, expect, it } from 'vitest'
import {
  ReglerLaVisibiliteCartoValidation,
  ReglerMaVisibiliteCartoValidation,
} from './regler-la-visibilite-carto.validation'

const MEDIATEUR_ID = '0b7e2d4a-91f3-4c2e-8d5a-3e6f9a1b2c4d'

describe('ReglerMaVisibiliteCartoValidation', () => {
  it('garde la visibilité choisie', () => {
    expect(ReglerMaVisibiliteCartoValidation.parse({ visible: false })).toEqual(
      {
        visible: false,
      },
    )
  })

  it('refuse une visibilité qui n’est pas un booléen', () => {
    expect(
      ReglerMaVisibiliteCartoValidation.safeParse({ visible: 'oui' }).success,
    ).toBe(false)
  })
})

describe('ReglerLaVisibiliteCartoValidation', () => {
  it('garde le médiateur et la visibilité choisie', () => {
    expect(
      ReglerLaVisibiliteCartoValidation.parse({
        mediateurId: MEDIATEUR_ID,
        visible: true,
      }),
    ).toEqual({ mediateurId: MEDIATEUR_ID, visible: true })
  })

  it('refuse un médiateur qui n’est pas un identifiant', () => {
    expect(
      ReglerLaVisibiliteCartoValidation.safeParse({
        mediateurId: 'mediateur',
        visible: true,
      }).success,
    ).toBe(false)
  })
})
