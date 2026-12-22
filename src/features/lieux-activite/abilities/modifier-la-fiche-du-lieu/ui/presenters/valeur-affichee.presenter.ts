import type {
  Adresse,
  Contact,
  Presentation,
} from '@gouvfr-anct/lieux-de-mediation-numerique'
import { telephoneDisplayString } from '@/libraries/telephone'
import {
  estPublie,
  type VisibiliteCartographie,
} from '../../../../domain/cartographie-nationale/visibilite-cartographie'
import type {
  ChampCompare,
  ValeurComparee,
} from '../../../../domain/differences'

export type ValeurAffichee =
  | { readonly _tag: 'Absente' }
  | { readonly _tag: 'Texte'; readonly texte: string }
  | { readonly _tag: 'Liste'; readonly valeurs: readonly string[] }
  | { readonly _tag: 'Horaires'; readonly osm: string }

const ABSENTE = { _tag: 'Absente' } as const

const nonVide = (morceaux: readonly (string | null | undefined)[]): string[] =>
  morceaux.filter((morceau): morceau is string => morceau != null)

const morceauxDuContact = (contact: Contact): string[] =>
  nonVide([
    contact.telephone == null
      ? null
      : telephoneDisplayString(contact.telephone),
    ...(contact.courriels ?? []),
    ...(contact.site_web ?? []),
  ])

const presentationLisible = (presentation: Presentation): string =>
  nonVide([presentation.resume, presentation.detail]).join(' — ')

const texte = (valeur: string): ValeurAffichee => ({
  _tag: 'Texte',
  texte: valeur,
})

const liste = (valeurs: readonly string[]): ValeurAffichee => {
  const [seule, ...autres] = valeurs

  if (seule === undefined) {
    return ABSENTE
  }

  return autres.length === 0 ? texte(seule) : { _tag: 'Liste', valeurs }
}

const horaires = (valeur: string): ValeurAffichee => ({
  _tag: 'Horaires',
  osm: valeur,
})

const enListe = (valeurs: readonly unknown[]): ValeurAffichee =>
  liste(valeurs.map(String))

const adresseLisible = (adresse: Adresse): ValeurAffichee =>
  texte(
    nonVide([
      adresse.voie,
      adresse.complement_adresse,
      `${adresse.code_postal} ${adresse.commune}`,
    ]).join(', '),
  )

const visibiliteLisible = (
  visibilite: VisibiliteCartographie,
): ValeurAffichee =>
  texte(
    estPublie(visibilite)
      ? 'Visible sur la cartographie nationale'
      : 'Masqué sur la cartographie nationale',
  )

const afficheurs: {
  readonly [C in ChampCompare]: (
    valeur: NonNullable<ValeurComparee<C>>,
  ) => ValeurAffichee
} = {
  nom: texte,
  adresse: adresseLisible,
  visibilite: visibiliteLisible,
  typologies: enListe,
  itinerance: enListe,
  contact: (contact) => liste(morceauxDuContact(contact)),
  horaires,
  ficheAccesLibre: texte,
  priseRdv: texte,
  presentation: (presentation) => texte(presentationLisible(presentation)),
  formationsLabels: enListe,
  services: enListe,
  modalitesAccompagnement: enListe,
  modalitesAcces: enListe,
  fraisACharge: enListe,
  publicsSpecifiquementAdresses: enListe,
  priseEnChargeSpecifique: enListe,
}

export const affichee = <C extends ChampCompare>(
  champ: C,
  valeur: ValeurComparee<C>,
): ValeurAffichee => (valeur == null ? ABSENTE : afficheurs[champ](valeur))
