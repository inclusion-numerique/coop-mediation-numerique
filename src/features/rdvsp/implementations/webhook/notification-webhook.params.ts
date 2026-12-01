import { z } from 'zod'
import {
  dateDeLaModification,
  dateDeLEtatNotifie,
} from '../../domain/webhook/date-de-l-etat-notifie'
import {
  EvenementWebhook,
  evenementsWebhook,
} from '../../domain/webhook/evenement-webhook'
import type { NotificationWebhook } from '../../domain/webhook/notification-webhook'

const enveloppePayload = z.object({
  data: z.unknown(),
  meta: z.object({
    model: z.string(),
    event: z.enum(evenementsWebhook),
    payload_computed_at: z.unknown().optional(),
    event_occurred_at: z.unknown().optional(),
    timestamp: z.unknown().optional(),
  }),
})

const dateLisible = (valeur: unknown): Date | null =>
  typeof valeur === 'string' && !Number.isNaN(Date.parse(valeur))
    ? new Date(valeur)
    : null

const modelesTraites: Readonly<Record<string, 'rdv' | 'usager'>> = {
  Rdv: 'rdv',
  User: 'usager',
}

export const lireNotificationWebhook = (
  corps: unknown,
): NotificationWebhook | null => {
  const analyse = enveloppePayload.safeParse(corps)

  if (!analyse.success) {
    return null
  }

  const { model, event, payload_computed_at, event_occurred_at, timestamp } =
    analyse.data.meta
  const modele = modelesTraites[model]

  if (modele === undefined) {
    return { _tag: 'ignoree', modele: model }
  }

  const etatDu = dateDeLEtatNotifie({
    calculeeLe: dateLisible(payload_computed_at),
    survenueLe: dateLisible(event_occurred_at),
    horodatage: dateLisible(timestamp),
  })

  return etatDu === null
    ? { _tag: 'nonDatee', modele: model }
    : {
        _tag: modele,
        evenement: EvenementWebhook(event),
        donnees: analyse.data.data,
        etatDu,
        modifieLe: dateDeLaModification({
          survenueLe: dateLisible(event_occurred_at),
          horodatage: dateLisible(timestamp),
        }),
      }
}
