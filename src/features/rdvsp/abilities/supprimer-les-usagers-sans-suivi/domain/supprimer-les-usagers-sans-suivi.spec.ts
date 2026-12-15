import { describe, expect, it } from 'vitest'
import { success } from '@/libraries/result'
import { UsagerId } from '../../../domain/identifiants/usager-id'
import { supprimerLesUsagersSansSuivi } from './supprimer-les-usagers-sans-suivi'

const maintenant = new Date('2026-12-15T05:00:00.000Z')

const ports = {
  lireLesUsagersSansSuivi: async () => [UsagerId(1), UsagerId(2)],
  supprimerLesCopiesSansSuivi: async () => undefined,
}

describe('supprimerLesUsagersSansSuivi', () => {
  it('supprime les copies relues depuis plus d’un jour', async () => {
    const resultat = await supprimerLesUsagersSansSuivi(ports)({
      maintenant,
      simuler: false,
    })

    expect(resultat).toEqual(
      success({
        _tag: 'Supprimes',
        usagerIds: [UsagerId(1), UsagerId(2)],
        relusAvant: new Date('2026-12-14T05:00:00.000Z'),
      }),
    )
  })

  it('signale les copies sans les supprimer pendant une simulation', async () => {
    const resultat = await supprimerLesUsagersSansSuivi(ports)({
      maintenant,
      simuler: true,
    })

    expect(resultat).toEqual(
      success({ _tag: 'Simules', usagerIds: [UsagerId(1), UsagerId(2)] }),
    )
  })
})
