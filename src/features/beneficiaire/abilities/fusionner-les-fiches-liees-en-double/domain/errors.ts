import type { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import type { EchecTechnique } from '@/libraries/result'

export type FusionRefusee = {
  readonly _tag:
    | 'BeneficiaireSourceIntrouvable'
    | 'BeneficiaireDestinationIntrouvable'
  readonly id: BeneficiaireId
}

export type SeparationIncoherente = {
  readonly _tag: 'SeparationIncoherente'
  readonly fiches: readonly BeneficiaireId[]
}

export type EchecDeFusionnerLesDoublons =
  | EchecTechnique
  | FusionRefusee
  | SeparationIncoherente
