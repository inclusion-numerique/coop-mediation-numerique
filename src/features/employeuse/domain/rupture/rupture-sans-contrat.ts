import { isAfter, TZDate } from '@/libraries/date'

export type EtatDuContrat =
  | { readonly _tag: 'EnCours' }
  | { readonly _tag: 'Rompu'; readonly le: Date }

export type ContratDeLaPersonne = {
  readonly debut: Date | null
  readonly etat: EtatDuContrat
}

export const etatDuContrat = (rupture: Date | null): EtatDuContrat =>
  rupture == null ? { _tag: 'EnCours' } : { _tag: 'Rompu', le: rupture }

export const debutDuJourAParis = (jour: Date): Date =>
  new Date(
    new TZDate(
      jour.getUTCFullYear(),
      jour.getUTCMonth(),
      jour.getUTCDate(),
      'Europe/Paris',
    ).getTime(),
  )

const rupturePassee = (
  contrat: ContratDeLaPersonne,
  maintenant: Date,
): Date | null =>
  contrat.etat._tag === 'Rompu' &&
  !isAfter(debutDuJourAParis(contrat.etat.le), maintenant)
    ? contrat.etat.le
    : null

const estActif = (contrat: ContratDeLaPersonne, maintenant: Date): boolean =>
  (contrat.debut == null || !isAfter(contrat.debut, maintenant)) &&
  rupturePassee(contrat, maintenant) == null

const derniereRupture = (
  contrats: readonly ContratDeLaPersonne[],
  maintenant: Date,
): Date | null =>
  contrats
    .map((contrat) => rupturePassee(contrat, maintenant))
    .filter((rupture) => rupture != null)
    .toSorted((a, b) => b.getTime() - a.getTime())[0] ?? null

export const ruptureSansContratActif = ({
  contrats,
  maintenant,
}: {
  readonly contrats: readonly ContratDeLaPersonne[]
  readonly maintenant: Date
}): Date | null => {
  const rupture = derniereRupture(contrats, maintenant)

  return rupture != null &&
    !contrats.some((contrat) => estActif(contrat, maintenant))
    ? rupture
    : null
}
