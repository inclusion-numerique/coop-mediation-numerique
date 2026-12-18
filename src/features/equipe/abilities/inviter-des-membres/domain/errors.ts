import type {
  ActionNonAutorisee,
  CoordinateurIntrouvable,
} from '../../../domain'
import type { Ecart } from './ecart'

export type AucuneInvitationAEnvoyer = {
  readonly _tag: 'AucuneInvitationAEnvoyer'
  readonly ecartes: readonly Ecart[]
}

export const AucuneInvitationAEnvoyer = (
  ecartes: readonly Ecart[],
): AucuneInvitationAEnvoyer => ({ _tag: 'AucuneInvitationAEnvoyer', ecartes })

export type PlafondDInvitationsAtteint = {
  readonly _tag: 'PlafondDInvitationsAtteint'
}

export const PlafondDInvitationsAtteint = (): PlafondDInvitationsAtteint => ({
  _tag: 'PlafondDInvitationsAtteint',
})

export type EchecDeInviterDesMembres =
  | ActionNonAutorisee
  | AucuneInvitationAEnvoyer
  | CoordinateurIntrouvable
  | PlafondDInvitationsAtteint
