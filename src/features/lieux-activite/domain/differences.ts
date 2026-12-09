import type { VisibiliteCartographie } from './cartographie-nationale/visibilite-cartographie'
import type { Fiche } from './fiche'
import type { Lieu } from './lieu'
import { memeAdresse } from './registre/meme-adresse'
import type { SectionDeLaFiche } from './section-de-la-fiche'

export type LieuCompare = Pick<Lieu, 'fiche' | 'visibilite'>

type ValeursComparees = Fiche & {
  readonly visibilite: VisibiliteCartographie
}

const valeursDe = ({ fiche, visibilite }: LieuCompare): ValeursComparees => ({
  ...fiche,
  visibilite,
})

const CHAMPS = [
  { champ: 'nom', libelle: 'Nom', section: 'InformationsGenerales' },
  { champ: 'adresse', libelle: 'Adresse', section: 'InformationsGenerales' },
  {
    champ: 'typologies',
    libelle: 'Typologies',
    section: 'InformationsGenerales',
  },
  {
    champ: 'itinerance',
    libelle: 'Itinérance',
    section: 'InformationsGenerales',
  },
  {
    champ: 'visibilite',
    libelle: 'Visibilité sur la cartographie nationale',
    section: 'VisibiliteCartographie',
  },
  { champ: 'contact', libelle: 'Contact', section: 'InformationsPratiques' },
  { champ: 'horaires', libelle: 'Horaires', section: 'InformationsPratiques' },
  {
    champ: 'ficheAccesLibre',
    libelle: 'Fiche accès libre',
    section: 'InformationsPratiques',
  },
  {
    champ: 'priseRdv',
    libelle: 'Prise de rendez-vous',
    section: 'InformationsPratiques',
  },
  { champ: 'presentation', libelle: 'Présentation', section: 'Description' },
  {
    champ: 'formationsLabels',
    libelle: 'Formations et labels',
    section: 'Description',
  },
  {
    champ: 'services',
    libelle: 'Services',
    section: 'ServicesEtAccompagnement',
  },
  {
    champ: 'modalitesAccompagnement',
    libelle: 'Modalités d’accompagnement',
    section: 'ServicesEtAccompagnement',
  },
  {
    champ: 'modalitesAcces',
    libelle: 'Modalités d’accès',
    section: 'ModalitesAccesAuService',
  },
  {
    champ: 'fraisACharge',
    libelle: 'Frais à charge',
    section: 'ModalitesAccesAuService',
  },
  {
    champ: 'publicsSpecifiquementAdresses',
    libelle: 'Publics spécifiquement adressés',
    section: 'TypesDePublicsAccueillis',
  },
  {
    champ: 'priseEnChargeSpecifique',
    libelle: 'Prise en charge spécifique',
    section: 'TypesDePublicsAccueillis',
  },
] as const satisfies readonly {
  champ: keyof ValeursComparees
  libelle: string
  section: SectionDeLaFiche
}[]

export type ChampCompare = (typeof CHAMPS)[number]['champ']

const CHAMPS_SIGNALES = ['adresse'] as const satisfies readonly ChampCompare[]

type ChampSignale = (typeof CHAMPS_SIGNALES)[number]

export type ChampATrancher = Exclude<ChampCompare, ChampSignale>

export const estATrancher = (champ: ChampCompare): champ is ChampATrancher =>
  !CHAMPS_SIGNALES.some((signale) => signale === champ)

export type ValeurComparee<C extends ChampCompare = ChampCompare> =
  ValeursComparees[C]

export type OrigineDuChoix = 'coop' | 'registre'

export type ChoixDesDifferences = Readonly<
  Partial<Record<ChampATrancher, OrigineDuChoix>>
>

export type Difference = {
  readonly champ: ChampCompare
  readonly libelle: string
  readonly section: SectionDeLaFiche
  readonly aTrancher: boolean
  readonly coop: ValeurComparee
  readonly registre: ValeurComparee
}

const memeValeur = (une: unknown, autre: unknown): boolean => {
  if (Array.isArray(une) && Array.isArray(autre)) {
    const rangee = [...autre].sort()

    return (
      une.length === autre.length &&
      [...une].sort().every((valeur, index) => valeur === rangee[index])
    )
  }

  if (une == null || autre == null) return une == null && autre == null

  if (typeof une === 'object' && typeof autre === 'object')
    return JSON.stringify(trie(une)) === JSON.stringify(trie(autre))

  return une === autre
}

const trie = (valeur: object): unknown =>
  Object.fromEntries(
    Object.entries(valeur)
      .filter(([, contenu]) => contenu != null)
      .sort(([une], [autre]) => une.localeCompare(autre)),
  )

type Egalite<C extends ChampCompare> = (
  une: ValeurComparee<C>,
  autre: ValeurComparee<C>,
) => boolean

const EGALITES: { readonly [C in ChampCompare]?: Egalite<C> } = {
  adresse: memeAdresse,
}

const egales = <C extends ChampCompare>(
  champ: C,
  une: ValeurComparee<C>,
  autre: ValeurComparee<C>,
): boolean => {
  const egalite: Egalite<C> | undefined = EGALITES[champ]

  return egalite == null ? memeValeur(une, autre) : egalite(une, autre)
}

export const differences = (
  lieuCoop: LieuCompare,
  lieuRegistre: LieuCompare,
): readonly Difference[] => {
  const coop = valeursDe(lieuCoop)
  const registre = valeursDe(lieuRegistre)

  return CHAMPS.filter(
    ({ champ }) => !egales(champ, coop[champ], registre[champ]),
  ).map(({ champ, libelle, section }) => ({
    champ,
    libelle,
    section,
    aTrancher: estATrancher(champ),
    coop: coop[champ],
    registre: registre[champ],
  }))
}

export const sectionsConcernees = (
  ecarts: readonly Difference[],
): readonly SectionDeLaFiche[] => [
  ...new Set(ecarts.map(({ section }) => section)),
]
