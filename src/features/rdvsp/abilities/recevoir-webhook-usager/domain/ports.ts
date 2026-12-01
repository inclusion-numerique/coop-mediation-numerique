import type { Result } from '@/libraries/result'
import type { DateDEtat } from '../../../domain/date-d-etat'
import type { PayloadInexploitable } from '../../../domain/errors'
import type { UsagerId } from '../../../domain/identifiants/usager-id'
import type {
  PropagerLaModificationDUsager,
  TracerUneSuppression,
} from '../../../domain/ports'
import type { Usager } from '../../../domain/usager'
import type { BeneficiaireLie } from './decision-webhook-usager'
import type { AnonymisationDeLUsager } from './webhook-usager-traite'

export type LireNotificationUsager = (
  payload: unknown,
) => Result<Usager, PayloadInexploitable>

export type BeneficiairesLiesAUsager = (
  usagerId: UsagerId,
) => Promise<readonly BeneficiaireLie[]>

export type UsagerConnu = (usagerId: UsagerId) => Promise<{
  readonly usager: Usager
  readonly etatLuLe: DateDEtat
} | null>

export type MettreAJourUsager = (mise: {
  readonly usager: Usager
  readonly etatDu: Date
}) => Promise<void>

export type AnonymiserEtSupprimerUsager = (
  anonymisation: AnonymisationDeLUsager,
) => Promise<void>

export type RecevoirWebhookUsagerPorts = {
  readonly lireNotification: LireNotificationUsager
  readonly beneficiairesLies: BeneficiairesLiesAUsager
  readonly usagerConnu: UsagerConnu
  readonly propagerLaModification: PropagerLaModificationDUsager
  readonly mettreAJour: MettreAJourUsager
  readonly anonymiserEtSupprimer: AnonymiserEtSupprimerUsager
  readonly tracerLaSuppression: TracerUneSuppression
}
