import type { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import type { DuplicateBeneficiaire } from '@/features/beneficiaire/domain/doublon-de-beneficiaire'
import type { MediateurId } from '@/features/beneficiaire/domain/mediateur-id'
import type { BeneficiaireDoublon } from './beneficiaire-doublon'

export type DetecterLesDoublons = (input: {
  readonly beneficiaireId: BeneficiaireId
  readonly mediateurId: MediateurId
  readonly maintenant: Date
}) => Promise<DuplicateBeneficiaire[]>

export type DetecterDoublons = (input: {
  readonly mediateurId: MediateurId
  readonly fuzzyMatching?: boolean
}) => Promise<{
  readonly count: number
  readonly duplicates: BeneficiaireDoublon[]
}>
