import { dateAsIsoDay, formatInTimeZone, isEqual } from '@/libraries/date'
import { htmlToText } from '@/libraries/texte'
import type {
  ActiviteDeCoordination,
  CriteresDesCoordinations,
  TagDeLActivite,
} from '../../../../domain'
import {
  autreAvecPrecision,
  libelleDeLEchelon,
  libelleDeLInitiative,
  libelleDuType,
  libelleDuTypeDeStructure,
  objetsDe,
  organisateursDe,
  thematiquesDe,
} from '../../../../ui/labels/libelles/coordination.labels'

type Type = ActiviteDeCoordination['_tag']

const SAUT_DE_LIGNE = '\n'
const SANS_OBJET = '/'

const ENTETES = [
  'Date de l’activité',
  'Type',
  'Durée (min.)',
  'Participants',
  'Médiateur·ice·s numérique·s',
  'Structure·s',
  'Autres acteur.trice.s',
  'Nom de l’évènement',
  'Type d’animation, type d’évènement, nature du partenariat',
  'Organisé par',
  'Structure·s partenaire·s (Nom)',
  'Structure·s partenaire·s (type)',
  'Échelon territorial de l’évènement ou du partenariat',
  'Qui est à l’initiative de cette intervention ?',
  'Thématique(s) d’animation',
  'Tags',
  'Notes',
  'Enregistrée le',
  'Dernière modification le',
  'ID CRA',
]

type DuType<T extends Type> = Extract<ActiviteDeCoordination, { _tag: T }>

const estParmi = <T extends Type>(
  activite: ActiviteDeCoordination,
  types: readonly T[],
): activite is DuType<T> => {
  const parmi: readonly Type[] = types
  return parmi.includes(activite._tag)
}

const pour =
  (activite: ActiviteDeCoordination) =>
  <T extends Type>(
    types: readonly T[],
    valeur: (activite: DuType<T>) => string | number | null,
  ): string | number =>
    estParmi(activite, types) ? (valeur(activite) ?? '') : SANS_OBJET

const lignes = (valeurs: readonly string[]): string =>
  valeurs.join(SAUT_DE_LIGNE)

const horodatage =
  (fuseau: string) =>
  (date: Date): string =>
    formatInTimeZone(date, fuseau, "dd/MM/yyyy 'à' HH:mm")

const ligneDe = (fuseau: string) => (activite: ActiviteDeCoordination) => {
  const seulementPour = pour(activite)

  return [
    new Date(`${activite.date}T00:00:00.000Z`),
    libelleDuType(activite._tag),
    seulementPour(['Animation'], ({ duree }) => duree),
    seulementPour(['Evenement'], ({ participants }) => participants),
    seulementPour(['Animation'], ({ intervenants }) => intervenants.mediateurs),
    seulementPour(['Animation'], ({ intervenants }) => intervenants.structures),
    seulementPour(
      ['Animation'],
      ({ intervenants }) => intervenants.autresActeurs,
    ),
    seulementPour(['Evenement', 'Partenariat'], ({ nom }) => nom),
    lignes(objetsDe(autreAvecPrecision)(activite)),
    seulementPour(['Evenement'], (evenement) =>
      lignes(organisateursDe(autreAvecPrecision)(evenement)),
    ),
    seulementPour(['Partenariat'], ({ structuresPartenaires }) =>
      lignes(structuresPartenaires.map(({ nom }) => nom)),
    ),
    seulementPour(['Partenariat'], ({ structuresPartenaires }) =>
      lignes(
        structuresPartenaires.map(({ type }) => libelleDuTypeDeStructure(type)),
      ),
    ),
    seulementPour(['Evenement', 'Partenariat'], ({ echelon }) =>
      // Stryker disable next-line ConditionalExpression: un libellé introuvable se rend par la valeur, ici absente
      echelon === null ? null : libelleDeLEchelon(echelon),
    ),
    seulementPour(['Animation'], ({ initiative }) =>
      // Stryker disable next-line ConditionalExpression: un libellé introuvable se rend par la valeur, ici absente
      initiative === null ? null : libelleDeLInitiative(initiative),
    ),
    seulementPour(['Animation'], (animation) =>
      lignes(thematiquesDe(autreAvecPrecision)(animation)),
    ),
    lignes(activite.tags.map(({ nom }) => nom)),
    htmlToText(activite.notes ?? ''),
    horodatage(fuseau)(activite.creation),
    isEqual(activite.creation, activite.modification)
      ? ''
      : horodatage(fuseau)(activite.modification),
    activite.id,
  ]
}

const filtresDe = (
  { periode, types }: CriteresDesCoordinations,
  tags: readonly TagDeLActivite[],
): readonly (readonly string[])[] => [
  [
    'Période',
    periode === null
      ? '-'
      : `${dateAsIsoDay(periode.du)} - ${dateAsIsoDay(periode.au)}`,
  ],
  ['Type d’activité', types.map(libelleDuType).join(', ') || '-'],
  ['Tags', tags.map(({ nom }) => nom).join(', ') || '-'],
]

export const lignesDesCoordinations = ({
  activites,
  criteres,
  tags,
  fuseau,
}: {
  activites: readonly ActiviteDeCoordination[]
  criteres: CriteresDesCoordinations
  tags: readonly TagDeLActivite[]
  fuseau: string
}) => ({
  entetes: ENTETES,
  lignes: activites.map(ligneDe(fuseau)),
  filtres: filtresDe(criteres, tags),
})
