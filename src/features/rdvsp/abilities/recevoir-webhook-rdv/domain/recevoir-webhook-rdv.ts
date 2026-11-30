import type { RdvId } from '@/features/rdvsp/domain/identifiants/rdv-id'
import type { SuppressionNotifiee } from '@/features/rdvsp/domain/ports'
import {
  type Rapprochement,
  rapprocherLesUsagers,
} from '@/features/rdvsp/domain/rapprochement'
import type { Rdv } from '@/features/rdvsp/domain/rdv/rdv'
import type { EvenementWebhook } from '@/features/rdvsp/domain/webhook/evenement-webhook'
import { type Result, success } from '@/libraries/result'
import { decisionPourWebhookRdv, RaisonIgnore } from './decision-webhook'
import type { EchecDeRecevoirWebhookRdv } from './errors'
import type { RecevoirWebhookRdvPorts } from './ports'

export type WebhookRdvTraite =
  | {
      readonly _tag: 'ignore'
      readonly raison: RaisonIgnore | 'compteInconnu' | 'organisationInconnue'
    }
  | {
      readonly _tag: 'ignore'
      readonly raison: Extract<RaisonIgnore, 'dejaSupprime'>
      readonly trace: SuppressionNotifiee
    }
  | {
      readonly _tag: 'supprime'
      readonly rdvId: RdvId
      readonly trace: SuppressionNotifiee | null
    }
  | {
      readonly _tag: 'enregistre'
      readonly rdv: Rdv
      readonly rapprochement: Rapprochement
    }

export const recevoirWebhookRdv =
  ({
    lireNotification,
    comptePourWebhook,
    rdvConnuParId,
    organisationConnue,
    enregistrer,
    supprimer,
    tracerLaSuppression,
    lireLesUsagersARapprocher,
    rapprocherLesBeneficiaires,
  }: RecevoirWebhookRdvPorts) =>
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
  }): Promise<Result<WebhookRdvTraite, EchecDeRecevoirWebhookRdv>> => {
    const notification = lireNotification(payload)

    if (!notification.success) {
      return notification
    }

    const { agentId, rdv } = notification.data
    const compte = await comptePourWebhook(agentId)

    if (compte === null) {
      return success({ _tag: 'ignore', raison: RaisonIgnore('compteInconnu') })
    }

    if (evenement === 'destroyed') {
      const trace: SuppressionNotifiee = {
        modele: 'rdv',
        id: rdv.id,
        supprimeLe: etatDu,
      }
      await tracerLaSuppression(trace)

      if ((await rdvConnuParId(rdv.id)) === null) {
        return success({
          _tag: 'ignore',
          raison: RaisonIgnore('dejaSupprime'),
          trace,
        })
      }

      await supprimer(rdv.id)
      return success({ _tag: 'supprime', rdvId: rdv.id, trace })
    }

    const decision = decisionPourWebhookRdv({
      recu: rdv,
      etatDu,
      connu: await rdvConnuParId(rdv.id),
      synchroniserDepuis: compte.synchroniserDepuis,
    })

    if (decision._tag === 'ignorer') {
      return success({ _tag: 'ignore', raison: decision.raison })
    }

    if (decision._tag === 'supprimer') {
      await supprimer(rdv.id)
      return success({ _tag: 'supprime', rdvId: rdv.id, trace: null })
    }

    if (!(await organisationConnue(rdv.organisationId))) {
      return success({
        _tag: 'ignore',
        raison: RaisonIgnore('organisationInconnue'),
      })
    }

    await enregistrer({ rdv, brut: payload, etatDu })

    const rapprochement = await rapprocherLesUsagers({
      lireLesUsagersARapprocher,
      rapprocherLesBeneficiaires,
    })({
      usagerIds: rdv.participations.map(
        (participation) => participation.usagerId,
      ),
      mediateurId: compte.mediateurId,
      maintenant,
    })

    return success({
      _tag: 'enregistre',
      rdv,
      rapprochement: rapprochement.data,
    })
  }
