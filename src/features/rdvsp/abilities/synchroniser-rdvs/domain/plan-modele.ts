import type { BilanModele } from '../../../domain/compte/bilan-synchronisation'

export type PlanModele<T> = {
  readonly aCreer: readonly T[]
  readonly aMettreAJour: readonly T[]
  readonly remplacements: readonly { readonly connu: T; readonly recu: T }[]
  readonly inchanges: readonly T[]
  readonly ignores: readonly T[]
  readonly importes: readonly T[]
}

export const planifierModele = <T, Id>({
  recus,
  connus,
  cle,
  modifie,
  dejaTraites,
  aIgnorer,
  importInitial,
}: {
  readonly recus: readonly T[]
  readonly connus: ReadonlyMap<Id, T>
  readonly cle: (element: T) => Id
  readonly modifie: (connu: T, recu: T) => boolean
  readonly dejaTraites: ReadonlySet<Id>
  readonly aIgnorer: ReadonlySet<Id>
  readonly importInitial: (element: T) => boolean
}): PlanModele<T> => {
  const tous = [
    ...new Map(
      recus
        .filter((element) => !dejaTraites.has(cle(element)))
        .map((element): readonly [Id, T] => [cle(element), element]),
    ).values(),
  ]
  const uniques = tous.filter((element) => !aIgnorer.has(cle(element)))
  const aCreer = uniques.filter((element) => !connus.has(cle(element)))
  const remplacements = uniques.flatMap((recu) => {
    const connu = connus.get(cle(recu))
    return connu !== undefined && modifie(connu, recu) ? [{ connu, recu }] : []
  })

  return {
    aCreer,
    aMettreAJour: remplacements.map(({ recu }) => recu),
    remplacements,
    inchanges: uniques.filter((element) => {
      const connu = connus.get(cle(element))
      return connu !== undefined && !modifie(connu, element)
    }),
    ignores: tous.filter((element) => aIgnorer.has(cle(element))),
    importes: aCreer.filter(importInitial),
  }
}

export type { BilanModele } from '../../../domain/compte/bilan-synchronisation'
export {
  bilanVide,
  cumulerBilans,
} from '../../../domain/compte/bilan-synchronisation'

export const bilanDuPlan = <T>(plan: PlanModele<T>): BilanModele => ({
  noop: plan.inchanges.length,
  created: plan.aCreer.length,
  updated: plan.aMettreAJour.length,
  deleted: 0,
  ignored: plan.ignores.length,
  importes: plan.importes.length,
})
