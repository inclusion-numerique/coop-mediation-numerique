import type { ContratLu } from '../consultation/emploi-lu'
import type { Employeuse } from '../employeuse'

export type ContratALaDate =
  | { readonly _tag: 'SansContrat' }
  | { readonly _tag: 'SousContrat'; readonly employeuse: Employeuse }

type ContratDate = {
  readonly employeuse: Employeuse
  readonly debut: Date
  readonly rupture: Date | null
}

const contratsDates = (contrats: readonly ContratLu[]): ContratDate[] =>
  contrats.flatMap(({ employeuse, debut, rupture }) =>
    debut === null ? [] : [{ employeuse, debut, rupture }],
  )

// Seule la rupture termine un contrat : la date de fin prévue n'est jamais
// fiable, un contrat pouvant être prolongé sans qu'elle soit mise à jour. Après
// la rupture, plus rien ne couvre les jours jusqu'au début d'un contrat suivant.
const couvre = (contrat: ContratDate, date: Date): boolean =>
  contrat.debut <= date && (contrat.rupture === null || date <= contrat.rupture)

export const contratALaDate = (
  contrats: readonly ContratLu[],
  date: Date,
): ContratALaDate => {
  const couvrant = contratsDates(contrats)
    .filter((contrat) => couvre(contrat, date))
    .toSorted((a, b) => b.debut.getTime() - a.debut.getTime())
    .at(0)
  return couvrant === undefined
    ? { _tag: 'SansContrat' }
    : { _tag: 'SousContrat', employeuse: couvrant.employeuse }
}
