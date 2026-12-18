import type { EvenementWebhook } from './evenement-webhook'
import type { NotificationWebhook } from './notification-webhook'

type NotificationATraiter = {
  readonly evenement: EvenementWebhook
  readonly donnees: unknown
  readonly etatDu: Date
  readonly modifieLe: Date | null
}

export type AiguillageWebhook<T> = {
  readonly traiterRdv: (notification: NotificationATraiter) => Promise<T>
  readonly traiterUsager: (notification: NotificationATraiter) => Promise<T>
  readonly journaliser: (message: string) => void
}

export const aiguillerNotificationWebhook =
  <T>({ traiterRdv, traiterUsager, journaliser }: AiguillageWebhook<T>) =>
  (notification: NotificationWebhook): Promise<T | null> => {
    if (notification._tag === 'ignoree') {
      journaliser(`modèle non traité : ${notification.modele}`)
      return Promise.resolve(null)
    }

    if (notification._tag === 'nonDatee') {
      journaliser(
        `notification ${notification.modele} ignorée : payloadInexploitable`,
      )
      return Promise.resolve(null)
    }

    journaliser(`traitement d'une notification ${notification._tag}`)

    const { evenement, donnees, etatDu, modifieLe } = notification

    return Promise.resolve(
      notification._tag === 'rdv'
        ? traiterRdv({ evenement, donnees, etatDu, modifieLe })
        : traiterUsager({ evenement, donnees, etatDu, modifieLe }),
    )
  }
