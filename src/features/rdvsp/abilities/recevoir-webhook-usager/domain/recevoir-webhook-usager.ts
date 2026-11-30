import { type Result, success } from '@/libraries/result'
import type { EvenementWebhook } from '../../../domain/webhook/evenement-webhook'
import { decisionPourWebhookUsager } from './decision-webhook-usager'
import type { EchecDeRecevoirWebhookUsager } from './errors'
import type { RecevoirWebhookUsagerPorts } from './ports'
import type {
  AnonymisationDeLUsager,
  WebhookUsagerTraite,
} from './webhook-usager-traite'

export const recevoirWebhookUsager =
  ({
    lireNotification,
    beneficiairesLies,
    etatDeLUsager,
    mettreAJour,
    anonymiserEtSupprimer,
    tracerLaSuppression,
  }: RecevoirWebhookUsagerPorts) =>
  async ({
    evenement,
    payload,
    maintenant,
    etatDu,
  }: {
    readonly evenement: EvenementWebhook
    readonly payload: unknown
    readonly maintenant: Date
    readonly etatDu: Date
  }): Promise<Result<WebhookUsagerTraite, EchecDeRecevoirWebhookUsager>> => {
    const notification = lireNotification(payload)

    if (!notification.success) {
      return notification
    }

    const usager = notification.data
    const beneficiaires = await beneficiairesLies(usager.id)

    const decision = decisionPourWebhookUsager({
      evenement,
      beneficiairesLies: beneficiaires,
      etatDu,
      etatConnu: await etatDeLUsager(usager.id),
    })

    if (decision._tag === 'ignorer') {
      return success({ _tag: 'ignore', raison: decision.raison })
    }

    if (decision._tag === 'mettreAJour') {
      await mettreAJour({ usager, etatDu })
      return success({ _tag: 'misAJour', usager })
    }

    const anonymisation: AnonymisationDeLUsager = {
      usagerId: usager.id,
      beneficiaires,
      anonymiseLe: maintenant,
    }

    await tracerLaSuppression({
      modele: 'usager',
      id: usager.id,
      supprimeLe: etatDu,
    })
    await anonymiserEtSupprimer(anonymisation)

    return success({ _tag: 'anonymiseEtSupprime', ...anonymisation })
  }
