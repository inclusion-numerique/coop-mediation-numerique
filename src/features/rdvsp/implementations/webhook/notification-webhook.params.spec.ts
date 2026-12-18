import { describe, expect, it } from 'vitest'
import { EvenementWebhook } from '../../domain/webhook/evenement-webhook'
import { lireNotificationWebhook } from './notification-webhook.params'

const enveloppe = (meta: Record<string, unknown>) => ({
  data: { id: 1 },
  meta: { model: 'Rdv', event: 'updated', ...meta },
})

describe('lireNotificationWebhook', () => {
  it('date l’état notifié de l’instant où RDV l’a lu', () => {
    expect(
      lireNotificationWebhook(
        enveloppe({
          payload_computed_at: '2026-11-30T11:00:02.123+01:00',
          event_occurred_at: '2026-11-30T11:00:01.000+01:00',
        }),
      ),
    ).toStrictEqual({
      _tag: 'rdv',
      evenement: EvenementWebhook('updated'),
      donnees: { id: 1 },
      etatDu: new Date('2026-11-30T10:00:02.123Z'),
      modifieLe: new Date('2026-11-30T10:00:01.000Z'),
    })
  })

  it('se replie sur l’ancien horodatage quand les dates récentes manquent', () => {
    expect(
      lireNotificationWebhook(
        enveloppe({ timestamp: '2026-11-30T10:00:00.000Z' }),
      ),
    ).toStrictEqual({
      _tag: 'rdv',
      evenement: EvenementWebhook('updated'),
      donnees: { id: 1 },
      etatDu: new Date('2026-11-30T10:00:00.000Z'),
      modifieLe: new Date('2026-11-30T10:00:00.000Z'),
    })
  })

  it('signale une notification qui ne porte aucune date', () => {
    expect(lireNotificationWebhook(enveloppe({}))).toStrictEqual({
      _tag: 'nonDatee',
      modele: 'Rdv',
    })
  })

  it('ignore une date illisible plutôt que d’inventer un instant', () => {
    expect(
      lireNotificationWebhook(enveloppe({ payload_computed_at: 'hier' })),
    ).toStrictEqual({ _tag: 'nonDatee', modele: 'Rdv' })
  })

  it('ignore une date qui n’est pas un texte', () => {
    expect(
      lireNotificationWebhook(
        enveloppe({ payload_computed_at: 1764496800000 }),
      ),
    ).toStrictEqual({ _tag: 'nonDatee', modele: 'Rdv' })
  })

  it('confie une notification d’usager au traitement des usagers', () => {
    expect(
      lireNotificationWebhook({
        data: { id: 2 },
        meta: {
          model: 'User',
          event: 'created',
          timestamp: '2026-11-30T10:00:00.000Z',
        },
      })?._tag,
    ).toBe('usager')
  })

  it('ignore une notification d’un modèle non traité', () => {
    expect(
      lireNotificationWebhook({
        data: { id: 3 },
        meta: { model: 'Agent', event: 'updated' },
      }),
    ).toStrictEqual({ _tag: 'ignoree', modele: 'Agent' })
  })

  it('ne lit pas un corps qui n’est pas une notification', () => {
    expect(lireNotificationWebhook({ data: { id: 1 } })).toBeNull()
  })
})
