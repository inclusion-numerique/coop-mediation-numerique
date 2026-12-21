import { describe, expect, it } from 'vitest'
import { LIMITE_DU_CORPS_DES_ACTIONS } from '../corps-des-actions'
import { avecLimiteDuCorps } from './limite-du-corps'

const CROCHETS_ET_GUILLEMETS = 4

const actionQuiRenvoieSaSaisie = avecLimiteDuCorps(async (saisie: string) => ({
  success: true as const,
  data: saisie.length,
}))

describe('limite du corps d’une action appelée depuis le navigateur', () => {
  it('appelle l’action quand le corps atteint tout juste la limite', async () => {
    const saisie = 'a'.repeat(
      LIMITE_DU_CORPS_DES_ACTIONS - CROCHETS_ET_GUILLEMETS,
    )

    expect(await actionQuiRenvoieSaSaisie(saisie)).toEqual({
      success: true,
      data: saisie.length,
    })
  })

  it('change un corps qui dépasse la limite en échec CorpsTropVolumineux', async () => {
    const saisie = 'a'.repeat(
      LIMITE_DU_CORPS_DES_ACTIONS - CROCHETS_ET_GUILLEMETS + 1,
    )

    expect(await actionQuiRenvoieSaSaisie(saisie)).toEqual({
      success: false,
      error: { code: 'CorpsTropVolumineux' },
    })
  })

  it('compte les octets du corps, pas ses caractères', async () => {
    const saisie = 'é'.repeat(LIMITE_DU_CORPS_DES_ACTIONS / 2)

    expect(await actionQuiRenvoieSaSaisie(saisie)).toEqual({
      success: false,
      error: { code: 'CorpsTropVolumineux' },
    })
  })
})
