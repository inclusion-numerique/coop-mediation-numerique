import type { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import type { MediateurId } from '@/features/beneficiaire/domain/mediateur-id'
import type { EchecTechnique, Result } from '@/libraries/result'
import type { GroupeDeDoublons } from './doublons'
import type { FusionRefusee } from './errors'

type LireLesGroupesDeDoublons = () => Promise<
  Result<readonly GroupeDeDoublons[], EchecTechnique>
>

type FusionnerUneFiche = (fusion: {
  readonly sourceId: BeneficiaireId
  readonly destinationId: BeneficiaireId
  readonly mediateurId: MediateurId
  readonly maintenant: Date
}) => Promise<Result<unknown, FusionRefusee>>

type DelierUneFiche = (deliaison: {
  readonly id: BeneficiaireId
  readonly maintenant: Date
}) => Promise<Result<unknown, EchecTechnique>>

export type FusionnerLesFichesLieesEnDoublePorts = {
  readonly lireLesGroupesDeDoublons: LireLesGroupesDeDoublons
  readonly fusionnerUneFiche: FusionnerUneFiche
  readonly delierUneFiche: DelierUneFiche
}
