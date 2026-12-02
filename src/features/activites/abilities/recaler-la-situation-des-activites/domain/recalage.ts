import type {
  ActiviteId,
  Commune,
  DateDActivite,
  EmployeuseALaDate,
  SituationFigee,
} from '../../../domain'

export type ContratDuJour =
  | { readonly _tag: 'SansContrat' }
  | { readonly _tag: 'SousContrat'; readonly employeuse: EmployeuseALaDate }

export type CalendrierDesContrats = (date: DateDActivite) => ContratDuJour

export type ActiviteARecaler =
  | {
      readonly _tag: 'ImportV1'
      readonly id: ActiviteId
      readonly situation: SituationFigee
    }
  | {
      readonly _tag: 'Saisie'
      readonly id: ActiviteId
      readonly date: DateDActivite
      readonly aDistance: boolean
      readonly situation: SituationFigee
    }

type CommuneADistance =
  | { readonly _tag: 'Inchangee' }
  | { readonly _tag: 'Rattachee'; readonly commune: Commune | null }

export type ActiviteRecalee =
  | {
      readonly _tag: 'ImportV1'
      readonly id: ActiviteId
      readonly avant: SituationFigee
      readonly apres: SituationFigee
    }
  | {
      readonly _tag: 'Saisie'
      readonly id: ActiviteId
      readonly date: DateDActivite
      readonly avant: SituationFigee
      readonly apres: SituationFigee
      readonly communeADistance: CommuneADistance
    }

const communeInchangee: CommuneADistance = { _tag: 'Inchangee' }

const recaleeV1 = (
  activite: Extract<ActiviteARecaler, { _tag: 'ImportV1' }>,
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
  activite: Extract<ActiviteARecaler, { _tag: 'Saisie' }>,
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

const aChange = ({ avant, apres }: ActiviteRecalee): boolean =>
  avant.employeuse !== apres.employeuse ||
  avant.conseillerNumerique !== apres.conseillerNumerique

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
