import type { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import type { FicheLiee } from '@/features/beneficiaire/domain/champs-partages'
import type { MediateurId } from '@/features/beneficiaire/domain/mediateur-id'
import type { EchecTechnique, Result } from '@/libraries/result'

export type LireLaFiche = (lecture: {
  readonly beneficiaireId: BeneficiaireId
  readonly mediateurId: MediateurId
  readonly maintenant: Date
}) => Promise<Result<FicheLiee | null, EchecTechnique>>

export type ChampsAEnvoyerALUsagerExternePorts = {
  readonly lireLaFiche: LireLaFiche
}
