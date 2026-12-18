import {
  Adresse,
  ComplementAdresse,
  Courriel,
  FicheAccesLibre,
  Horaires,
  Itinerance,
  Localisation,
  ModaliteAcces,
  Pivot,
  Presentation,
  sansDoublons,
  Telephone,
  telephoneCanonique,
  triee,
  Url,
} from '@gouvfr-anct/lieux-de-mediation-numerique'
import {
  fromTimetableOpeningHours,
  type Schedule,
} from '@gouvfr-anct/timetable-to-osm-opening-hours'
import { appendComment } from '@/features/lieux-activite/domain/saisie/horaires-d-ouverture'

export const SEPARATEUR_LISTE = '|'

export const nonVide = (valeur: string | null | undefined): string | null =>
  valeur != null && valeur.trim() !== '' ? valeur.trim() : null

export const siPresent =
  <T>(lire: (texte: string) => T | null) =>
  (texte: string | null | undefined): T | null =>
    texte == null ? null : lire(texte)

export const siNonVide =
  <T>(lire: (texte: string) => T | null) =>
  (valeur: string | null | undefined): T | null =>
    siPresent(lire)(nonVide(valeur))

export const urlSaisie = siNonVide(Url.safe)

export const ficheAccesLibreSaisie = siNonVide(FicheAccesLibre.safe)

export const sitesWebSaisis = (
  valeur: string | null | undefined,
): readonly Url[] =>
  valeur
    ?.split(SEPARATEUR_LISTE)
    .map(Url.safe)
    .filter((url): url is Url => url != null) ?? []

export const pivotSaisi = siNonVide(Pivot.safe)

export const presentationSaisie = (
  resume: string | null | undefined,
  detail: string | null | undefined,
): Presentation | null => {
  const resumeSaisi = nonVide(resume)
  const detailSaisi = nonVide(detail)

  if (resumeSaisi == null && detailSaisi == null) {
    return null
  }

  return Presentation.safe({
    ...(resumeSaisi == null ? {} : { resume: resumeSaisi }),
    ...(detailSaisi == null ? {} : { detail: detailSaisi }),
  })
}

export const telephoneValide = (
  numero: string | null | undefined,
): Telephone | null =>
  siPresent(Telephone.safe)(siNonVide(telephoneCanonique)(numero))

export type Coche = boolean | null | undefined

export const telephoneSaisi = (
  coche: Coche,
  numero: string | null | undefined,
): Telephone | null => (coche ? telephoneValide(numero) : null)

export const labelsLibres = (
  labels: readonly (string | null | undefined)[],
): string[] =>
  triee(
    sansDoublons(
      labels.map(nonVide).filter((label): label is string => label != null),
    ),
  )

export const courrielsValides = (
  adresses: readonly (string | null | undefined)[],
): readonly Courriel[] =>
  adresses
    .map(siNonVide(Courriel.safe))
    .filter((courriel): courriel is Courriel => courriel != null)

export const courrielsSaisis = (
  coche: Coche,
  adresse: string | null | undefined,
): readonly Courriel[] => (coche ? courrielsValides([adresse]) : [])

export const modalitesAccesSaisies = (saisie: {
  readonly surPlace?: Coche
  readonly parTelephone?: Coche
  readonly parMail?: Coche
}): ModaliteAcces[] => [
  ...(saisie.surPlace ? [ModaliteAcces.SePresenter] : []),
  ...(saisie.parTelephone ? [ModaliteAcces.Telephoner] : []),
  ...(saisie.parMail ? [ModaliteAcces.ContacterParMail] : []),
]

export type AdresseSaisie = {
  readonly nom: string
  readonly commune: string
  readonly codePostal: string
  readonly codeInsee: string
  readonly latitude: number
  readonly longitude: number
}

export const complementAdresseSaisi = siNonVide(ComplementAdresse.safe)

export const adresseSaisie = (
  ban: AdresseSaisie,
  complement: string | null | undefined,
): Adresse | null => {
  const complementSaisi = complementAdresseSaisi(complement)
  const candidate = {
    voie: ban.nom,
    commune: ban.commune,
    code_postal: ban.codePostal,
    code_insee: ban.codeInsee,
    ...(complementSaisi == null ? {} : { complement_adresse: complementSaisi }),
  }

  return Adresse.safe(candidate)
}

export const localisationSaisie = (ban: AdresseSaisie): Localisation | null => {
  const candidate = { latitude: ban.latitude, longitude: ban.longitude }

  return Localisation.safe(candidate)
}

export const itineranceSaisie = (
  itinerant: boolean | null | undefined,
): Itinerance[] => {
  if (itinerant == null) {
    return []
  }
  return itinerant ? [Itinerance.Itinerant] : [Itinerance.Fixe]
}

export const horairesSaisis = (
  grille: Schedule,
  commentaire: string | null | undefined,
): Horaires | null =>
  siNonVide((osm) => Horaires.safe(appendComment(osm, nonVide(commentaire))))(
    fromTimetableOpeningHours(grille),
  )

export const horairesDeLaSource = siNonVide(Horaires.safe)
