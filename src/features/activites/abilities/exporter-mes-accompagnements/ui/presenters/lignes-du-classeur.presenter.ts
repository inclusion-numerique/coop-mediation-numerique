import { formatInTimeZone, isEqual } from '@/libraries/date'
import { htmlToText } from '@/libraries/texte'
import { booleanToYesNoLabel } from '@/libraries/ui'
import { valeurDe } from '../../../../../../libraries/collections'
import type { Equipement, Orientation } from '../../../../domain'
import {
  autonomieStars,
  autonomieValues,
} from '../../../../ui/labels/libelles/autonomie.labels'
import { materielLabels } from '../../../../ui/labels/libelles/materiel.labels'
import {
  niveauAtelierStars,
  niveauAtelierValues,
} from '../../../../ui/labels/libelles/niveau-atelier.labels'
import {
  genreLabels,
  statutSocialLabels,
  trancheAgeLabels,
} from '../../../../ui/labels/libelles/profil.labels'
import { structuresRedirectionLabels } from '../../../../ui/labels/libelles/structures-redirection.labels'
import { thematiqueLabels } from '../../../../ui/labels/libelles/thematique.labels'
import { typeActiviteLabels } from '../../../../ui/labels/libelles/type-activite.labels'
import { typeLieuLabels } from '../../../../ui/labels/libelles/type-lieu.labels'
import type {
  AccompagnementExporte,
  ActiviteExportee,
  ColonnesDeLExport,
  ExportDesAccompagnements,
  Identite,
} from '../../domain'

export type Cellule = string | number | boolean | Date

const SAUT_DE_LIGNE = '\n'

const si = <T>(condition: boolean, valeurs: readonly T[]): readonly T[] =>
  condition ? valeurs : []

export const entetesDuClasseur = ({
  personnel,
  source,
}: ColonnesDeLExport): readonly string[] => [
  'Date',
  'Enregistré le',
  'Dernière modification le',
  ...si(!personnel, [
    'Prénom du médiateur',
    'Nom du médiateur',
    'Rôle',
    'ID - Conum',
  ]),
  'Type',
  'Participants',
  ...si(personnel, ['Bénéficiaire']),
  'Canaux d’accompagnement',
  'Nom du lieu',
  'Adresse',
  'Commune',
  'Code postal',
  'Code Insee',
  'Durée (min)',
  'Nom de l’atelier',
  'Matériel numérique utilisé',
  'Thématique(s) d’accompagnement',
  'Tags',
  'Nom de la démarche administrative',
  'Niveau d’autonomie (ou de l’atelier)',
  'Bénéficiaire réorienté',
  'Structure de redirection',
  'Commune du bénéficiaire',
  'Code postal du bénéficiaire',
  'Code Insee du bénéficiaire',
  'Genre du bénéficiaire',
  'Tranche d’âge du bénéficiaire',
  'Statut du bénéficiaire',
  'Premier accompagnement',
  ...si(personnel, ['Notes supplémentaires']),
  ...si(source, ['Source de la donnée']),
  'ID CRA',
]

const horodatage =
  (fuseau: string) =>
  (instant: Date): string =>
    formatInTimeZone(instant, fuseau, "dd/MM/yyyy 'à' HH:mm")

const jourDe = (date: string): Date => new Date(`${date}T00:00:00.000Z`)

export const nomAffiche = ({ prenom, nom }: Identite): string =>
  [prenom, nom].filter((partie) => partie !== null).join(' ') ||
  'Bénéficiaire anonyme'

const equipementAffiche = (equipement: Equipement): string => {
  if (equipement._tag === 'AucunMateriel') {
    return materielLabels.Aucun
  }
  if (equipement._tag === 'NonRenseigne') {
    return ''
  }
  return equipement.materiels
    .map((materiel) => valeurDe(materielLabels)(materiel))
    .join(SAUT_DE_LIGNE)
}

const niveauAffiche = (activite: ActiviteExportee): string => {
  if (activite._tag === 'Individuel') {
    return activite.autonomie === null
      ? ''
      : `${valeurDe(autonomieStars)(activite.autonomie)}/${autonomieValues.length}`
  }
  return activite.niveau === null
    ? ''
    : `${valeurDe(niveauAtelierStars)(activite.niveau)}/${niveauAtelierValues.length}`
}

const orientationDe = (activite: ActiviteExportee): Orientation =>
  activite._tag === 'Individuel'
    ? activite.orientation
    : { _tag: 'NonRenseignee' }

const reorienteAffiche = (orientation: Orientation): string =>
  orientation._tag === 'NonRenseignee'
    ? ''
    : booleanToYesNoLabel(orientation._tag === 'Oriente')

const redirectionAffichee = (orientation: Orientation): string =>
  orientation._tag === 'Oriente' && orientation.vers !== null
    ? valeurDe(structuresRedirectionLabels)(orientation.vers)
    : ''

const SOURCE_AFFICHEE = {
  ImportV1: 'Espace coop (V1)',
  Coop: 'La Coop de la médiation numérique (V2)',
} as const

const horodatagesDe = (
  activite: ActiviteExportee,
  fuseau: string,
): readonly Cellule[] => [
  jourDe(activite.date),
  horodatage(fuseau)(activite.creation),
  isEqual(activite.creation, activite.modification)
    ? ''
    : horodatage(fuseau)(activite.modification),
]

const cellulesDuMediateur = ({
  mediateur,
}: ActiviteExportee): readonly Cellule[] => [
  mediateur.prenom ?? '',
  mediateur.nom ?? '',
  mediateur.conseillerNumerique ? 'Conseiller Numérique' : 'Médiateur',
  mediateur.conseillerNumerique,
]

const cellulesDuLieu = (activite: ActiviteExportee): readonly Cellule[] => [
  valeurDe(typeLieuLabels)(activite.typeDeLieu),
  activite.lieu.nom ?? '',
  activite.lieu.adresse ?? '',
  activite.lieu.commune ?? '',
  activite.lieu.codesPostaux ?? '',
  activite.lieu.codeInsee ?? '',
]

const cellulesDeLaMediation = (
  activite: ActiviteExportee,
): readonly Cellule[] => {
  const orientation = orientationDe(activite)
  return [
    activite.duree,
    activite._tag === 'Collectif' ? (activite.titre ?? '') : '',
    equipementAffiche(activite.equipement),
    activite.thematiques
      .map((thematique) => valeurDe(thematiqueLabels)(thematique))
      .join(SAUT_DE_LIGNE),
    activite.tags.join(SAUT_DE_LIGNE),
    activite.precisionDeDemarche ?? '',
    niveauAffiche(activite),
    reorienteAffiche(orientation),
    redirectionAffichee(orientation),
  ]
}

const cellulesDuBeneficiaire = ({
  residence,
  genre,
  trancheDAge,
  statutSocial,
  premierAccompagnement,
}: AccompagnementExporte): readonly Cellule[] => [
  residence.commune ?? '',
  residence.codesPostaux ?? '',
  residence.codeInsee ?? '',
  valeurDe(genreLabels)(genre),
  valeurDe(trancheAgeLabels)(trancheDAge),
  valeurDe(statutSocialLabels)(statutSocial),
  booleanToYesNoLabel(premierAccompagnement),
]

const rangAffiche = (rang: number, total: number): Cellule =>
  total === 1 ? 1 : `${rang + 1}/${total}`

const ligneDe =
  (activite: ActiviteExportee, colonnes: ColonnesDeLExport, fuseau: string) =>
  (accompagnement: AccompagnementExporte, rang: number): readonly Cellule[] => [
    ...horodatagesDe(activite, fuseau),
    ...si<Cellule>(!colonnes.personnel, cellulesDuMediateur(activite)),
    typeActiviteLabels[activite._tag],
    rangAffiche(rang, activite.accompagnements.length),
    ...si(colonnes.personnel, [nomAffiche(accompagnement.beneficiaire)]),
    ...cellulesDuLieu(activite),
    ...cellulesDeLaMediation(activite),
    ...cellulesDuBeneficiaire(accompagnement),
    ...si(colonnes.personnel, [
      activite.notes !== null && rang === 0 ? htmlToText(activite.notes) : '',
    ]),
    ...si(colonnes.source, [valeurDe(SOURCE_AFFICHEE)(activite.source)]),
    activite.id,
  ]

export const lignesDuClasseur = (
  activites: readonly ActiviteExportee[],
  colonnes: ColonnesDeLExport,
  fuseau: string,
): readonly (readonly Cellule[])[] =>
  activites.flatMap((activite) =>
    activite.accompagnements.map(ligneDe(activite, colonnes, fuseau)),
  )

export const nombreDAccompagnementsExportes = (
  activites: readonly ActiviteExportee[],
): number =>
  activites.reduce(
    (total, { accompagnements }) => total + accompagnements.length,
    0,
  )

export const contenuDuClasseur = (
  { activites, colonnes }: ExportDesAccompagnements,
  fuseau: string,
) => ({
  entetes: entetesDuClasseur(colonnes),
  lignes: lignesDuClasseur(activites, colonnes, fuseau),
  total: nombreDAccompagnementsExportes(activites),
})
