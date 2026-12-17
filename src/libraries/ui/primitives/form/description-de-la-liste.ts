const PARCOURS =
  'Parcourez-les avec les flèches haut et bas, puis choisissez avec Entrée.'

export const descriptionDeLaListe = (propositionsAuDepart: boolean): string =>
  propositionsAuDepart
    ? `Les propositions s’affichent avec la flèche bas et se réduisent pendant la saisie. ${PARCOURS}`
    : `Les propositions apparaissent automatiquement pendant la saisie. ${PARCOURS}`
