import type { LigneDeDonnees } from '@/libraries/data-table/table'

type DonneesDuMois = Readonly<Record<string, string | number>>

const nombre = (valeur: string | number | undefined): number =>
  typeof valeur === 'number' ? valeur : 0

export const lignesDuTableau = (
  donnees: readonly DonneesDuMois[],
  cles: readonly string[],
): readonly LigneDeDonnees[] =>
  donnees.map((ligne) => ({
    libelle: `${ligne['mois'] ?? ''}`,
    valeurs: cles.map((cle) => nombre(ligne[cle])),
  }))
