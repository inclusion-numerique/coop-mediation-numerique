import { describe, expect, it } from 'vitest'
import { lireNotificationUsager } from './notification-usager.params'

describe('lecture de la notification d’un usager', () => {
  it('traduit l’usager notifié', () => {
    expect(
      lireNotificationUsager({
        id: 200,
        first_name: 'Jean',
        last_name: 'Dupont',
      }),
    ).toMatchObject({
      success: true,
      data: { id: 200, prenom: 'Jean', nom: 'Dupont' },
    })
  })

  it('refuse un corps qui n’est pas un usager', () => {
    expect(lireNotificationUsager({ id: 200 })).toStrictEqual({
      success: false,
      error: { _tag: 'PayloadInexploitable' },
    })
  })
})
