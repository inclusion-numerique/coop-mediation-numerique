import type { EchecTechnique, Result } from '@/libraries/result'
import type { CompteRdvUtilisable } from '../../../domain/compte/compte-rdv'
import type { OrganisationId } from '../../../domain/identifiants/organisation-id'
import type { RdvId } from '../../../domain/identifiants/rdv-id'
import type { UsagerId } from '../../../domain/identifiants/usager-id'
import type { PorteeDeSynchronisation } from '../../../domain/portee-de-synchronisation'
import type {
  LireLesUsagersARapprocher,
  PropagerLaModificationDUsager,
  RapprocherLesBeneficiaires,
  RdvServicePublicApi,
} from '../../../domain/ports'
import type { EtatConnu, PlanLot, RdvImporte } from './plan-rdvs'

export type RdvsDejaImportes = (lecture: {
  readonly compte: CompteRdvUtilisable
  readonly portee: PorteeDeSynchronisation
}) => Promise<Result<readonly RdvImporte[], EchecTechnique>>

export type EtatConnuDuLot = (lecture: {
  readonly rdvIds: readonly RdvId[]
  readonly usagerIds: readonly UsagerId[]
  readonly portee: PorteeDeSynchronisation
}) => Promise<Result<EtatConnu, EchecTechnique>>

export type AppliquerPlanLot = (application: {
  readonly compte: CompteRdvUtilisable
  readonly plan: PlanLot
  readonly bruts: ReadonlyMap<RdvId, unknown>
  readonly etatDu: Date
}) => Promise<Result<void, EchecTechnique>>

export type SupprimerMotifsOrphelins = (
  organisationIds: readonly OrganisationId[],
) => Promise<Result<number, EchecTechnique>>

export type SupprimerRdvs = (suppression: {
  readonly rdvIds: readonly RdvId[]
  readonly ecritsAvant: Date
}) => Promise<Result<void, EchecTechnique>>

export type SynchroniserRdvsPorts = {
  readonly listerRdvs: RdvServicePublicApi['listerRdvs']
  readonly rdvsDejaImportes: RdvsDejaImportes
  readonly etatConnuDuLot: EtatConnuDuLot
  readonly appliquerPlan: AppliquerPlanLot
  readonly supprimerRdvs: SupprimerRdvs
  readonly supprimerMotifsOrphelins: SupprimerMotifsOrphelins
  readonly lireLesUsagersARapprocher: LireLesUsagersARapprocher
  readonly rapprocherLesBeneficiaires: RapprocherLesBeneficiaires
  readonly propagerLaModificationDUsager: PropagerLaModificationDUsager
}
