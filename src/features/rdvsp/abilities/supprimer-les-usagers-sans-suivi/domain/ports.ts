import type { UsagerId } from '../../../domain/identifiants/usager-id'

export type LireLesUsagersSansSuivi = (
  relusAvant: Date,
) => Promise<readonly UsagerId[]>

export type SupprimerLesCopiesSansSuivi = (suppression: {
  readonly usagerIds: readonly UsagerId[]
  readonly relusAvant: Date
}) => Promise<void>

export type SupprimerLesUsagersSansSuiviPorts = {
  readonly lireLesUsagersSansSuivi: LireLesUsagersSansSuivi
  readonly supprimerLesCopiesSansSuivi: SupprimerLesCopiesSansSuivi
}
