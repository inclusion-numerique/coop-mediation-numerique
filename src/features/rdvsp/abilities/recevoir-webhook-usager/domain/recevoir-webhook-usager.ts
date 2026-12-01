import { type Result, success } from '@/libraries/result'
import { modificationDeLUsager } from '../../../domain/champs-partages'
import { DateDEtat } from '../../../domain/date-d-etat'
import type { SuppressionNotifiee } from '../../../domain/ports'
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
    usagerConnu,
    mettreAJour,
    anonymiserEtSupprimer,
    tracerLaSuppression,
    propagerLaModification,
  }: RecevoirWebhookUsagerPorts) =>
  async ({
    evenement,
    payload,
    maintenant,
    etatDu,
    modifieLe,
  }: {
    readonly evenement: EvenementWebhook
    readonly payload: unknown
    readonly maintenant: Date
    readonly etatDu: Date
    readonly modifieLe: Date | null
  }): Promise<Result<WebhookUsagerTraite, EchecDeRecevoirWebhookUsager>> => {
    const notification = lireNotification(payload)

    if (!notification.success) {
      return notification
    }

    const usager = notification.data
    const beneficiaires = await beneficiairesLies(usager.id)
    const connu = await usagerConnu(usager.id)

    const decision = decisionPourWebhookUsager({
      evenement,
      beneficiairesLies: beneficiaires,
      etatDu,
      etatConnu: connu?.etatLuLe ?? DateDEtat(null),
    })

    if (decision._tag === 'ignorer') {
      return success({ _tag: 'ignore', raison: decision.raison })
    }

    if (decision._tag === 'mettreAJour') {
      await mettreAJour({ usager, etatDu })

      const modification =
        connu === null
          ? null
          : modificationDeLUsager({
              reference: connu.usager,
              recu: usager,
              modifieLe,
            })

      if (modification !== null) {
        await propagerLaModification({ modification, maintenant })
      }

      return success({ _tag: 'misAJour', usager, modification })
    }

    const anonymisation: AnonymisationDeLUsager = {
      usagerId: usager.id,
      beneficiaires,
      anonymiseLe: maintenant,
    }

    const trace: SuppressionNotifiee = {
      modele: 'usager',
      id: usager.id,
      supprimeLe: etatDu,
    }

    await tracerLaSuppression(trace)
    await anonymiserEtSupprimer(anonymisation)

    return success({ _tag: 'anonymiseEtSupprime', ...anonymisation, trace })
  }
