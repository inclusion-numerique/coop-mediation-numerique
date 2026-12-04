import type { EmployeuseId } from '../../../domain/employeuse-id'
import type { RuptureAConfirmer } from '../../../domain/rupture/confirmation-attendue'
import type { UtilisateurId } from '../../../domain/utilisateur-id'

export type ConfirmationDeLEmployeuse = {
  readonly utilisateurId: UtilisateurId
  readonly employeuseId: EmployeuseId
  readonly rupture: RuptureAConfirmer
  readonly confirmationPrecedenteLe: Date | null
  readonly confirmeeLe: Date
  readonly activitesReattribuees: number
}
