type AccesDeLaPage =
  | 'Public'
  | 'Anonyme'
  | 'Compte'
  | 'Mediateur'
  | 'Coordinateur'
  | 'MediateurOuCoordinateur'
  | 'Administration'

export type FichierDePage = {
  readonly fichier: string
  readonly source: string
}

export type PageDuSite = {
  readonly chemin: string
  readonly titre: string
  readonly acces: AccesDeLaPage
}

const ACCES_PAR_CONTROLE: readonly (readonly [string, AccesDeLaPage])[] = [
  ['authenticateAdmin', 'Administration'],
  ['authenticateMediateurOrCoordinateur', 'MediateurOuCoordinateur'],
  ['authenticateMediateur', 'Mediateur'],
  ['authenticateCoordinateur', 'Coordinateur'],
  ['authenticateUser', 'Compte'],
]

const ACCES_PARTICULIERS: ReadonlyMap<string, AccesDeLaPage> = new Map([
  ['/', 'Anonyme'],
  ['/connexion', 'Anonyme'],
  ['/coop/lieux-activite', 'Mediateur'],
])

const ETAPES_HORS_DU_PLAN: readonly string[] = [
  '/connexion/erreur',
  '/connexion/verification',
  '/coop/invitation',
  '/coop/mes-beneficiaires/importer/erreur',
  '/coop/mes-outils/rdv-service-public',
  '/deconnexion',
  '/en-savoir-plus',
  '/inscription',
  '/migration',
]

const TITRE = /title:\s*metadataTitle\(\s*(['"`])((?:(?!\1)[^$])*)\1,?\s*\)/

const DECLARE_UN_TITRE = /export const (?:metadata|generateMetadata)\b/

const AFFICHE_UN_CONTENU = /(?:=>|return)\s*\(?\s*</

const cheminDeLaPage = (fichier: string): string =>
  `/${fichier
    .split('/')
    .slice(0, -1)
    .filter((segment) => !/^\(.*\)$/.test(segment))
    .join('/')}`

const estSousLeChemin = (parent: string) => (chemin: string) =>
  chemin === parent || chemin.startsWith(`${parent}/`)

const estUneEtape = (chemin: string): boolean =>
  ETAPES_HORS_DU_PLAN.some((etape) => estSousLeChemin(etape)(chemin))

const accesPropre = (
  chemin: string,
  source: string,
): AccesDeLaPage | undefined =>
  ACCES_PARTICULIERS.get(chemin) ??
  ACCES_PAR_CONTROLE.find(([controle]) => source.includes(`${controle}(`))?.[1]

const cheminsParents = (chemin: string): readonly string[] =>
  chemin
    .split('/')
    .slice(1, -1)
    .map((_, rang, segments) => `/${segments.slice(0, rang + 1).join('/')}`)
    .toReversed()

const estPrecis = (acces: AccesDeLaPage | undefined): acces is AccesDeLaPage =>
  acces !== undefined && acces !== 'Compte'

const accesDe =
  (accesPropres: ReadonlyMap<string, AccesDeLaPage | undefined>) =>
  (chemin: string): AccesDeLaPage =>
    [chemin, ...cheminsParents(chemin)]
      .map((candidat) => accesPropres.get(candidat))
      .find(estPrecis) ??
    accesPropres.get(chemin) ??
    'Public'

export const pagesSansTitre = (
  fichiers: readonly FichierDePage[],
): readonly string[] =>
  fichiers
    .filter(
      ({ source }) =>
        AFFICHE_UN_CONTENU.test(source) && !DECLARE_UN_TITRE.test(source),
    )
    .map(({ fichier }) => fichier)

export const pagesDuSite = (
  fichiers: readonly FichierDePage[],
): readonly PageDuSite[] => {
  const acces = accesDe(
    new Map(
      fichiers.map(({ fichier, source }) => {
        const chemin = cheminDeLaPage(fichier)
        return [chemin, accesPropre(chemin, source)]
      }),
    ),
  )

  return fichiers
    .flatMap(({ fichier, source }) => {
      const chemin = cheminDeLaPage(fichier)
      const titre = source.match(TITRE)?.[2]
      return titre === undefined || chemin.includes('[') || estUneEtape(chemin)
        ? []
        : [{ chemin, titre, acces: acces(chemin) }]
    })
    .toSorted((a, b) => a.chemin.localeCompare(b.chemin))
}
