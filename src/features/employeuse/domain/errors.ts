export type UtilisateurIntrouvable = {
  readonly _tag: 'UtilisateurIntrouvable'
}

export const UtilisateurIntrouvable = (): UtilisateurIntrouvable => ({
  _tag: 'UtilisateurIntrouvable',
})

export type AucuneConfirmationAttendue = {
  readonly _tag: 'AucuneConfirmationAttendue'
}

export const AucuneConfirmationAttendue = (): AucuneConfirmationAttendue => ({
  _tag: 'AucuneConfirmationAttendue',
})

export type EchecDeLaConfirmationAttendue =
  | UtilisateurIntrouvable
  | AucuneConfirmationAttendue
