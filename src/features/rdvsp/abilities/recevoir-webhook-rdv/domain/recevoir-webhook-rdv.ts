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

type Compte = NonNullable<
  Awaited<ReturnType<RecevoirWebhookRdvPorts['comptePourWebhook']>>
>

const supprimerLeRdvDetruit =
  ({
    tracerLaSuppression,
    rdvConnuParId,
    supprimer,
  }: RecevoirWebhookRdvPorts) =>
  async (rdv: Rdv, etatDu: Date): Promise<WebhookRdvTraite> => {
    const trace: SuppressionNotifiee = {
      modele: 'rdv',
      id: rdv.id,
      supprimeLe: etatDu,
    }
    await tracerLaSuppression(trace)

    if ((await rdvConnuParId(rdv.id)) === null) {
      return { _tag: 'ignore', raison: RaisonIgnore('dejaSupprime'), trace }
    }

    await supprimer(rdv.id)
    return { _tag: 'supprime', rdvId: rdv.id, trace }
  }

const enregistrerLeRdv =
  ({
    organisationConnue,
    enregistrer,
    lireLesUsagersARapprocher,
    rapprocherLesBeneficiaires,
  }: RecevoirWebhookRdvPorts) =>
  async (
    rdv: Rdv,
    compte: Compte,
    etatDu: Date,
    maintenant: Date,
  ): Promise<WebhookRdvTraite> => {
    if (!(await organisationConnue(rdv.organisationId))) {
      return { _tag: 'ignore', raison: RaisonIgnore('organisationInconnue') }
    }

    await enregistrer({ rdv, etatDu })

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

    return { _tag: 'enregistre', rdv, rapprochement: rapprochement.data }
  }

const traiterLeRdvRecu =
  (ports: RecevoirWebhookRdvPorts) =>
  async (
    rdv: Rdv,
    compte: Compte,
    etatDu: Date,
    maintenant: Date,
  ): Promise<WebhookRdvTraite> => {
    const decision = decisionPourWebhookRdv({
      recu: rdv,
      etatDu,
      connu: await ports.rdvConnuParId(rdv.id),
      synchroniserDepuis: compte.synchroniserDepuis,
    })

    if (decision._tag === 'ignorer') {
      return { _tag: 'ignore', raison: decision.raison }
    }

    if (decision._tag === 'supprimer') {
      await ports.supprimer(rdv.id)
      return { _tag: 'supprime', rdvId: rdv.id, trace: null }
    }

    return enregistrerLeRdv(ports)(rdv, compte, etatDu, maintenant)
  }

export const recevoirWebhookRdv =
  (ports: RecevoirWebhookRdvPorts) =>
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
    const notification = ports.lireNotification(payload)

    if (!notification.success) {
      return notification
    }

    const { agentId, rdv } = notification.data
    const compte = await ports.comptePourWebhook(agentId)

    if (compte === null) {
      return success({ _tag: 'ignore', raison: RaisonIgnore('compteInconnu') })
    }

    return success(
      evenement === 'destroyed'
        ? await supprimerLeRdvDetruit(ports)(rdv, etatDu)
        : await traiterLeRdvRecu(ports)(rdv, compte, etatDu, maintenant),
    )
  }
