import {
  type ActiviteARecaler,
  type ActiviteRecalee,
  aChange,
  communeInchangee,
  type DateDActivite,
  type EmployeuseALaDate,
} from '../../../domain'

export type ContratDuJour =
  | { readonly _tag: 'SansContrat' }
  | { readonly _tag: 'SousContrat'; readonly employeuse: EmployeuseALaDate }

export type CalendrierDesContrats = (date: DateDActivite) => ContratDuJour

const recaleeV1 = (
  activite: Extract<ActiviteARecaler, { readonly _tag: 'ImportV1' }>,
): ActiviteRecalee => ({
  _tag: 'ImportV1',
  id: activite.id,
  avant: activite.situation,
  apres: { ...activite.situation, conseillerNumerique: true },
})

// Hors contrat, l'employeuse figée est conservée : le recalage ne l'efface
// jamais. Sous contrat, l'activité rejoint l'employeuse du contrat, et une
// activité à distance prend sa commune quand l'employeuse change.
const recaleeSaisie = (
  activite: Extract<ActiviteARecaler, { readonly _tag: 'Saisie' }>,
  contrat: ContratDuJour,
): ActiviteRecalee => {
  if (contrat._tag === 'SansContrat') {
    return {
      _tag: 'Saisie',
      id: activite.id,
      date: activite.date,
      avant: activite.situation,
      apres: { ...activite.situation, conseillerNumerique: false },
      communeADistance: communeInchangee,
    }
  }
  const changeDEmployeuse =
    contrat.employeuse.id !== activite.situation.employeuse
  return {
    _tag: 'Saisie',
    id: activite.id,
    date: activite.date,
    avant: activite.situation,
    apres: { employeuse: contrat.employeuse.id, conseillerNumerique: true },
    communeADistance:
      activite.aDistance && changeDEmployeuse
        ? { _tag: 'Rattachee', commune: contrat.employeuse.commune }
        : communeInchangee,
  }
}

export const recalageDuMediateur = (
  activites: readonly ActiviteARecaler[],
  calendrier: CalendrierDesContrats,
): readonly ActiviteRecalee[] =>
  activites
    .map((activite) =>
      activite._tag === 'ImportV1'
        ? recaleeV1(activite)
        : recaleeSaisie(activite, calendrier(activite.date)),
    )
    .filter(aChange)
