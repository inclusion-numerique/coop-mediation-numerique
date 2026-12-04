import type { EmployeuseId } from '../../../domain/employeuse-id'
import type { LireLaSituationApresRupture } from '../../../domain/ports'
import type { Jour } from '../../../domain/rupture/jour'
import type { UtilisateurId } from '../../../domain/utilisateur-id'
import type { ConfirmationDeLEmployeuse } from './confirmation-de-l-employeuse'

type ReattribuerLesActivites = (reattribution: {
  readonly utilisateurId: UtilisateurId
  readonly employeuseId: EmployeuseId
  readonly du: Jour
  readonly au: Jour
}) => Promise<{ readonly reattribuees: number }>

export type EnregistrerLaConfirmation = (
  confirmation: ConfirmationDeLEmployeuse,
) => Promise<{ readonly enregistre: boolean }>

export type ConfirmerLEmployeuseApresRupturePorts = {
  readonly lireLaSituationApresRupture: LireLaSituationApresRupture
  readonly reattribuerLesActivites: ReattribuerLesActivites
  readonly enregistrer: EnregistrerLaConfirmation
}
