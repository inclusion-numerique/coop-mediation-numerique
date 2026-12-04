import type { EmployeuseId } from '../../../domain/employeuse-id'
import type {
  AucuneConfirmationAttendue,
  UtilisateurIntrouvable,
} from '../../../domain/errors'

export type SansEmployeuseAConfirmer = {
  readonly _tag: 'SansEmployeuseAConfirmer'
}

export const SansEmployeuseAConfirmer = (): SansEmployeuseAConfirmer => ({
  _tag: 'SansEmployeuseAConfirmer',
})

export type EmployeuseChangee = {
  readonly _tag: 'EmployeuseChangee'
  readonly attendue: EmployeuseId
  readonly actuelle: EmployeuseId
}

export const EmployeuseChangee = (
  attendue: EmployeuseId,
  actuelle: EmployeuseId,
): EmployeuseChangee => ({ _tag: 'EmployeuseChangee', attendue, actuelle })

export type EchecDeConfirmerLEmployeuseApresRupture =
  | UtilisateurIntrouvable
  | AucuneConfirmationAttendue
  | SansEmployeuseAConfirmer
  | EmployeuseChangee
