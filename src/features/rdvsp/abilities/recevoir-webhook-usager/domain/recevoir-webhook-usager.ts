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

type UsagerRecu = Extract<
  ReturnType<RecevoirWebhookUsagerPorts['lireNotification']>,
  { readonly success: true }
>['data']

type UsagerConnu = Awaited<
  ReturnType<RecevoirWebhookUsagerPorts['usagerConnu']>
>

const mettreAJourLUsager =
  ({ mettreAJour, propagerLaModification }: RecevoirWebhookUsagerPorts) =>
  async ({
    usager,
    connu,
    etatDu,
    modifieLe,
    maintenant,
  }: {
    readonly usager: UsagerRecu
    readonly connu: UsagerConnu
    readonly etatDu: Date
    readonly modifieLe: Date | null
    readonly maintenant: Date
  }): Promise<WebhookUsagerTraite> => {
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

    return { _tag: 'misAJour', usager, modification }
  }

const anonymiserLUsager =
  ({
    tracerLaSuppression,
    anonymiserEtSupprimer,
  }: RecevoirWebhookUsagerPorts) =>
  async (
    anonymisation: AnonymisationDeLUsager,
    etatDu: Date,
  ): Promise<WebhookUsagerTraite> => {
    const trace: SuppressionNotifiee = {
      modele: 'usager',
      id: anonymisation.usagerId,
      supprimeLe: etatDu,
    }

    await tracerLaSuppression(trace)
    await anonymiserEtSupprimer(anonymisation)

    return { _tag: 'anonymiseEtSupprime', ...anonymisation, trace }
  }

export const recevoirWebhookUsager =
  (ports: RecevoirWebhookUsagerPorts) =>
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
    const notification = ports.lireNotification(payload)

    if (!notification.success) {
      return notification
    }

    const usager = notification.data
    const beneficiaires = await ports.beneficiairesLies(usager.id)
    const connu = await ports.usagerConnu(usager.id)

    const decision = decisionPourWebhookUsager({
      evenement,
      beneficiairesLies: beneficiaires,
      etatDu,
      etatConnu: connu?.etatLuLe ?? DateDEtat(null),
    })

    if (decision._tag === 'ignorer') {
      return success({ _tag: 'ignore', raison: decision.raison })
    }

    return success(
      decision._tag === 'mettreAJour'
        ? await mettreAJourLUsager(ports)({
            usager,
            connu,
            etatDu,
            modifieLe,
            maintenant,
          })
        : await anonymiserLUsager(ports)(
            { usagerId: usager.id, beneficiaires, anonymiseLe: maintenant },
            etatDu,
          ),
    )
  }
