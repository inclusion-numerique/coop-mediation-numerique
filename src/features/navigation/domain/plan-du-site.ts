import type { RoleDuCompte } from './acces-a-la-coop'
import { CheminDePage } from './chemin-de-page'
import { TitreDePage } from './titre-de-page'

export type AccesDeLaPage =
  | 'Public'
  | 'Anonyme'
  | 'Compte'
  | 'Mediateur'
  | 'Coordinateur'
  | 'MediateurOuCoordinateur'
  | 'Administration'

export type Visiteur =
  | { readonly _tag: 'NonConnecte' }
  | { readonly _tag: 'InscriptionInachevee' }
  | { readonly _tag: 'Administrateur' }
  | {
      readonly _tag: 'Inscrit'
      readonly mediateur: boolean
      readonly coordinateur: boolean
    }

export type PageDuPlan = {
  readonly chemin: CheminDePage
  readonly titre: TitreDePage
  readonly acces: AccesDeLaPage
}

export type Rubrique = 'PagesPubliques' | 'Coop' | 'Administration'

export type EntreeDuPlan = PageDuPlan & {
  readonly sousPages: readonly EntreeDuPlan[]
}

export type RubriqueDuPlan = {
  readonly rubrique: Rubrique
  readonly pages: readonly EntreeDuPlan[]
}

type CompteConnecte = {
  readonly role: RoleDuCompte
  readonly inscriptionAchevee: boolean
  readonly mediateur: boolean
  readonly coordinateur: boolean
}

const RACINES: readonly (readonly [CheminDePage, Rubrique])[] = [
  [CheminDePage('/coop'), 'Coop'],
  [CheminDePage('/administration'), 'Administration'],
]

const RUBRIQUES: readonly Rubrique[] = [
  'Coop',
  'Administration',
  'PagesPubliques',
]

export const visiteurDuSite = (compte: CompteConnecte | null): Visiteur => {
  if (compte === null) {
    return { _tag: 'NonConnecte' }
  }
  if (compte.role === 'Admin') {
    return { _tag: 'Administrateur' }
  }
  if (!compte.inscriptionAchevee) {
    return { _tag: 'InscriptionInachevee' }
  }
  return {
    _tag: 'Inscrit',
    mediateur: compte.mediateur,
    coordinateur: compte.coordinateur,
  }
}

export const pageDuPlan = (page: {
  readonly chemin: string
  readonly titre: string
  readonly acces: AccesDeLaPage
}): PageDuPlan => ({
  chemin: CheminDePage(page.chemin),
  titre: TitreDePage(page.titre),
  acces: page.acces,
})

const ACCESSIBLE: Readonly<
  Record<AccesDeLaPage, (visiteur: Visiteur) => boolean>
> = {
  Public: () => true,
  Anonyme: ({ _tag }) => _tag === 'NonConnecte',
  Compte: ({ _tag }) => _tag !== 'NonConnecte',
  Mediateur: (visiteur) => visiteur._tag === 'Inscrit' && visiteur.mediateur,
  Coordinateur: (visiteur) =>
    visiteur._tag === 'Inscrit' && visiteur.coordinateur,
  MediateurOuCoordinateur: ({ _tag }) => _tag === 'Inscrit',
  Administration: ({ _tag }) => _tag === 'Administrateur',
}

const estSous =
  (parent: PageDuPlan) =>
  ({ chemin }: PageDuPlan): boolean =>
    chemin.startsWith(`${parent.chemin}/`)

const estUneRacine = ({ chemin }: PageDuPlan): boolean =>
  RACINES.some(([racine]) => racine === chemin)

const rubriqueDe = ({ chemin }: PageDuPlan): Rubrique =>
  RACINES.find(
    ([racine]) => chemin === racine || chemin.startsWith(`${racine}/`),
  )?.[1] ?? 'PagesPubliques'

const enArborescence = (
  pages: readonly PageDuPlan[],
): readonly EntreeDuPlan[] =>
  pages
    .filter(
      (page) =>
        !pages.some((parent) => !estUneRacine(parent) && estSous(parent)(page)),
    )
    .map((page) => ({
      ...page,
      sousPages: estUneRacine(page)
        ? []
        : enArborescence(pages.filter(estSous(page))),
    }))

export const planDuSite =
  (pages: readonly PageDuPlan[]) =>
  (visiteur: Visiteur): readonly RubriqueDuPlan[] => {
    const accessibles = pages.filter(({ acces }) => ACCESSIBLE[acces](visiteur))

    return RUBRIQUES.map((rubrique) => ({
      rubrique,
      pages: enArborescence(
        accessibles.filter((page) => rubriqueDe(page) === rubrique),
      ),
    })).filter(({ pages: retenues }) => retenues.length > 0)
  }
