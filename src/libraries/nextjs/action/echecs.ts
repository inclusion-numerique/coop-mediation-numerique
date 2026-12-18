export type CodeTransverse =
  | 'NonConnecte'
  | 'ActionInterdite'
  | 'SaisieInvalide'
  | 'Maintenance'
  | 'ErreurTechnique'
  | 'ServeurInjoignable'
  | 'VersionPerimee'

export type CodeDEchec<TCode extends string> = TCode | CodeTransverse

export type EchecDAction<TCode extends string = never> = {
  readonly code: CodeDEchec<TCode>
}

export type MessagesDEchec<TCode extends string> = Readonly<
  Record<TCode | CodeTransverse, string>
>

const MESSAGES_DES_ECHECS_TRANSVERSES: Readonly<
  Record<CodeTransverse, string>
> = {
  NonConnecte: 'Votre session a expiré, reconnectez-vous.',
  ActionInterdite: 'Vous n’avez pas accès à cette action.',
  SaisieInvalide: 'Certaines informations saisies ne sont pas valides.',
  Maintenance:
    'Le service est en maintenance, réessayez une fois la maintenance terminée.',
  ErreurTechnique: 'Une erreur inattendue est survenue, réessayez plus tard.',
  ServeurInjoignable:
    'Le service ne répond pas, vérifiez votre connexion internet puis réessayez.',
  VersionPerimee:
    'La Coop a été mise à jour depuis l’ouverture de cette page. Copiez votre saisie si besoin, puis rechargez la page pour continuer.',
}

export const messagesDEchec = <TCode extends string = never>(
  propres: Readonly<Record<TCode, string>> &
    Partial<Readonly<Record<CodeTransverse, never>>>,
): MessagesDEchec<TCode> => ({
  ...MESSAGES_DES_ECHECS_TRANSVERSES,
  ...propres,
})

export const ECHECS_TRANSVERSES: MessagesDEchec<never> =
  MESSAGES_DES_ECHECS_TRANSVERSES
