import type {
  AucuneConfirmationAttendue,
  UtilisateurIntrouvable,
} from '../../../domain/errors'

export type EchecDeConsulterLEmployeuseAConfirmer =
  | UtilisateurIntrouvable
  | AucuneConfirmationAttendue
