import type { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import type { MediateurId } from '@/features/beneficiaire/domain/mediateur-id'
import type { RdvUserId } from '@/features/beneficiaire/domain/rdv-user-id'

export type FicheEnDouble = {
  readonly id: BeneficiaireId
  readonly accompagnements: number
  readonly creation: Date
}

export type GroupeDeDoublons = {
  readonly mediateurId: MediateurId
  readonly rdvUserId: RdvUserId
  readonly fiches: readonly FicheEnDouble[]
}

export type Separation = {
  readonly liee: readonly BeneficiaireId[]
  readonly deliees: readonly (readonly BeneficiaireId[])[]
}

export type FusionPrevue = {
  readonly mediateurId: MediateurId
  readonly destinationId: BeneficiaireId
  readonly sourceIds: readonly BeneficiaireId[]
}

export type ReleveDesDoublons = {
  readonly groupes: number
  readonly fichesFusionnees: number
  readonly fusions: readonly FusionPrevue[]
  readonly deliaisons: readonly BeneficiaireId[]
}
