const LIENS_PERSONNELS =
  /\/(invitations|statistiques|mes-statistiques\/export)\/[^/?#\s"'[][^/?#\s"']*/g

export const masquerLesLiensPersonnels = (texte: string): string =>
  texte.replace(LIENS_PERSONNELS, '/$1/[masque]')
