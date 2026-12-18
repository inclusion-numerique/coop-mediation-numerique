import { describe, expect, it } from 'vitest'
import { ChoisirLaVisibiliteApresRuptureValidation } from './choisir-la-visibilite-apres-rupture.validation'

describe('ChoisirLaVisibiliteApresRuptureValidation', () => {
  it.each(['SouhaiteApparaitre', 'PrefereResterMasque'])(
    'garde la réponse %s',
    (reponse) => {
      expect(
        ChoisirLaVisibiliteApresRuptureValidation.parse({ reponse }),
      ).toEqual({ reponse })
    },
  )

  it('refuse une réponse inconnue', () => {
    expect(
      ChoisirLaVisibiliteApresRuptureValidation.safeParse({
        reponse: 'Peut-etre',
      }).success,
    ).toBe(false)
  })
})
