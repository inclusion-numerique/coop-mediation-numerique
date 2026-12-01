import type {
  LireLesTagsDetenus,
  Role,
  TagDuCoordinateur,
  TagId,
} from '../../../domain'
import type { RetraitApplique, RetraitDesTags } from './retrait-des-tags'

export type TagsDuCompte = {
  readonly duMediateur: readonly TagId[]
  readonly duCoordinateur: readonly TagDuCoordinateur[]
}

export type LireLesTagsDuCompte = (compte: Role) => Promise<TagsDuCompte>

export type AppliquerLeRetraitDesTags = (
  retrait: RetraitDesTags,
) => Promise<RetraitApplique>

export type RetirerLesTagsDUnComptePorts = {
  readonly lireLesTagsDuCompte: LireLesTagsDuCompte
  readonly lireLesTagsDetenus: LireLesTagsDetenus
  readonly appliquerLeRetrait: AppliquerLeRetraitDesTags
}
