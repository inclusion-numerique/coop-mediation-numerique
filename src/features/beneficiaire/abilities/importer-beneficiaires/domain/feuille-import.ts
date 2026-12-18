export type ValeurCellule = string | number | boolean | null

type LigneImport = readonly ValeurCellule[]

export type FeuilleImport = readonly LigneImport[]

export const valeurCellule = (
  feuille: FeuilleImport,
  numeroLigne: number,
  numeroColonne: number,
): ValeurCellule => feuille[numeroLigne - 1]?.[numeroColonne - 1] ?? null
