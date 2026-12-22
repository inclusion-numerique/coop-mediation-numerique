import { administrateur } from '@/features/utilisateurs/fixtures/administrateur'
import { coordinateurInscritAvecTout } from '@/features/utilisateurs/fixtures/coordinateurs/coordinateur-inscrit-avec-tout'
import {
  mediateurAvecActivite,
  mediateurAvecActiviteMediateurId,
} from '@/features/utilisateurs/fixtures/mediateurs/mediateur-avec-activite'
import { mediateurInscription } from '@/features/utilisateurs/fixtures/mediateurs/mediateur-inscription'
import { PAGES_DU_SITE } from '@/generated/plan-du-site'

export const PARTAGE = {
  id: '6f0d6f0e-5c1c-4a52-9d0b-2a4f5d9d7c11',
  mediateurId: mediateurAvecActiviteMediateurId,
}

const COMPTES = {
  public: null,
  inscription: mediateurInscription,
  mediateur: mediateurAvecActivite,
  coordinateur: coordinateurInscritAvecTout,
  administrateur,
} as const

type Visiteur = keyof typeof COMPTES

type PageControlee = {
  readonly route: string
  readonly chemin: string
  readonly visiteur: Visiteur
}

const VISITEUR_PAR_ACCES: Record<
  (typeof PAGES_DU_SITE)[number]['acces'],
  Visiteur
> = {
  Public: 'public',
  Anonyme: 'public',
  Mediateur: 'mediateur',
  Coordinateur: 'coordinateur',
  MediateurOuCoordinateur: 'mediateur',
  Administration: 'administrateur',
}

const ECRITES_PAR_UN_OUTIL_TIERS: ReadonlySet<string> = new Set([
  '/api/v1/documentation',
])

const pagesDuPlan: readonly PageControlee[] = PAGES_DU_SITE.filter(
  ({ chemin }) => !ECRITES_PAR_UN_OUTIL_TIERS.has(chemin),
).map(({ chemin, acces }) => ({
  route: chemin,
  chemin,
  visiteur: VISITEUR_PAR_ACCES[acces],
}))

const fixe =
  (visiteur: Visiteur) =>
  (chemin: string): PageControlee => ({ route: chemin, chemin, visiteur })

const LIEU = '36f20d7e-90ed-4932-911a-55320617ad56'
const AUTRE_LIEU = '36929ed7-3b6f-4ed3-9924-b5e1a6c27096'
const BENEFICIAIRE = '36929ed7-3b6f-4ed3-9924-b5e1a6c27096'

const pagesHorsDuPlan: readonly PageControlee[] = [
  ...['/connexion/erreur', '/connexion/verification', '/migration'].map(
    fixe('public'),
  ),
  ...[
    '/inscription/choisir-role',
    '/inscription/verifier-informations',
    '/inscription/lieux-activite',
    '/inscription/lieux-activite/structure-employeuse',
    '/inscription/recapitulatif',
  ].map(fixe('inscription')),
  ...[
    '/coop/invitation',
    '/coop/mes-beneficiaires/importer/erreur',
    '/coop/mes-outils/rdv-service-public/connexion-erreur',
    '/coop/mes-outils/rdv-service-public/connexion-reussie',
    '/coop/mes-outils/rdv-service-public/se-connecter',
    '/deconnexion',
    '/en-savoir-plus',
    '/en-savoir-plus/contribution',
    '/en-savoir-plus/mes-activites',
    '/en-savoir-plus/mes-beneficiaires',
    '/en-savoir-plus/mes-outils',
    '/en-savoir-plus/mes-statistiques',
  ].map(fixe('mediateur')),
  ...[
    '/en-savoir-plus/coordinateur/contribution',
    '/en-savoir-plus/coordinateur/mes-outils',
    '/en-savoir-plus/coordinateur/mes-statistiques',
    '/en-savoir-plus/coordinateur/mon-equipe',
  ].map(fixe('coordinateur')),
  fixe('administrateur')('/administration'),
]

const CRA_INDIVIDUEL = '1c083c39-beec-4606-ba1a-f1cdf173e5d4'
const CRA_COLLECTIF = '1b5d4e97-de3d-4e6d-87f2-b1ab28c6af5e'

const pagesAParametres: readonly PageControlee[] = [
  {
    route: '/coop/mes-activites/cra/individuel/[id]',
    chemin: `/coop/mes-activites/cra/individuel/${CRA_INDIVIDUEL}`,
    visiteur: 'mediateur',
  },
  {
    route: '/coop/mes-activites/cra/individuel/[id]/dupliquer',
    chemin: `/coop/mes-activites/cra/individuel/${CRA_INDIVIDUEL}/dupliquer`,
    visiteur: 'mediateur',
  },
  {
    route: '/coop/mes-activites/cra/collectif/[id]',
    chemin: `/coop/mes-activites/cra/collectif/${CRA_COLLECTIF}`,
    visiteur: 'mediateur',
  },
  {
    route: '/coop/mes-activites/cra/collectif/[id]/dupliquer',
    chemin: `/coop/mes-activites/cra/collectif/${CRA_COLLECTIF}/dupliquer`,
    visiteur: 'mediateur',
  },
  {
    route: '/statistiques/[shareId]',
    chemin: `/statistiques/${PARTAGE.id}`,
    visiteur: 'public',
  },
  {
    route: '/coop/mes-beneficiaires/[beneficiaireId]',
    chemin: `/coop/mes-beneficiaires/${BENEFICIAIRE}`,
    visiteur: 'mediateur',
  },
  {
    route: '/coop/mes-beneficiaires/[beneficiaireId]/accompagnements',
    chemin: `/coop/mes-beneficiaires/${BENEFICIAIRE}/accompagnements`,
    visiteur: 'mediateur',
  },
  {
    route: '/coop/mes-beneficiaires/[beneficiaireId]/modifier',
    chemin: `/coop/mes-beneficiaires/${BENEFICIAIRE}/modifier`,
    visiteur: 'mediateur',
  },
  {
    route: '/coop/mes-outils/[slug]',
    chemin: '/coop/mes-outils/rdv-service-public',
    visiteur: 'mediateur',
  },
  {
    route: '/coop/mon-reseau/[departement]',
    chemin: '/coop/mon-reseau/75',
    visiteur: 'mediateur',
  },
  {
    route: '/coop/mon-reseau/[departement]/acteurs',
    chemin: '/coop/mon-reseau/75/acteurs',
    visiteur: 'mediateur',
  },
  {
    route: '/coop/mon-reseau/[departement]/acteurs/[userId]',
    chemin: `/coop/mon-reseau/75/acteurs/${coordinateurInscritAvecTout.id}`,
    visiteur: 'mediateur',
  },
  {
    route: '/coop/mon-reseau/[departement]/lieux',
    chemin: '/coop/mon-reseau/75/lieux',
    visiteur: 'mediateur',
  },
  {
    route: '/coop/mon-reseau/[departement]/lieux/[id]',
    chemin: `/coop/mon-reseau/75/lieux/${LIEU}`,
    visiteur: 'coordinateur',
  },
  {
    route: '/administration/utilisateurs/[id]',
    chemin: `/administration/utilisateurs/${mediateurAvecActivite.id}`,
    visiteur: 'administrateur',
  },
  {
    route: '/administration/utilisateurs/[id]/equipe-coordonnee/ajouter',
    chemin: `/administration/utilisateurs/${coordinateurInscritAvecTout.id}/equipe-coordonnee/ajouter`,
    visiteur: 'administrateur',
  },
  {
    route: '/administration/utilisateurs/[id]/merge',
    chemin: `/administration/utilisateurs/${mediateurAvecActivite.id}/merge`,
    visiteur: 'administrateur',
  },
  {
    route: '/administration/utilisateurs/[id]/merge/[mergeId]',
    chemin: `/administration/utilisateurs/${mediateurAvecActivite.id}/merge/${coordinateurInscritAvecTout.id}`,
    visiteur: 'administrateur',
  },
  {
    route: '/administration/lieux-activite/[structureId]/modifier',
    chemin: `/administration/lieux-activite/${LIEU}/modifier`,
    visiteur: 'administrateur',
  },
  {
    route: '/administration/lieux-activite/[structureId]/merge',
    chemin: `/administration/lieux-activite/${LIEU}/merge`,
    visiteur: 'administrateur',
  },
  {
    route: '/administration/lieux-activite/[structureId]/merge/[mergeId]',
    chemin: `/administration/lieux-activite/${LIEU}/merge/${AUTRE_LIEU}`,
    visiteur: 'administrateur',
  },
  {
    route: '/administration/structures-employeuses/[structureAdministrativeId]',
    chemin: '/administration/structures-employeuses/1',
    visiteur: 'administrateur',
  },
]

const SANS_CONTROLE_DE_PAGE: readonly string[] = [
  ...ECRITES_PAR_UN_OUTIL_TIERS,
  '/aide',
  '/connexion/suivant',
  '/inscription',
  '/inscription/initialiser',
  '/inscription/renseigner-structure-employeuse',
  '/administration/clients-api/[id]',
  '/administration/fonctionnalites/rdvsp/[id]',
  '/coop/mes-activites/cra/animation/[id]',
  '/coop/mes-activites/cra/animation/[id]/dupliquer',
  '/coop/mes-activites/cra/evenement/[id]',
  '/coop/mes-activites/cra/evenement/[id]/dupliquer',
  '/coop/mes-activites/cra/partenariat/[id]',
  '/coop/mes-activites/cra/partenariat/[id]/dupliquer',
  '/coop/mes-beneficiaires/importer/analyse/[id]',
  '/coop/mes-equipes/[coordinateurId]',
  '/invitations/[data]',
  '/invitations/[data]/refuser',
]

const pages = [...pagesDuPlan, ...pagesHorsDuPlan, ...pagesAParametres]

export const pagesParVisiteur = (Object.keys(COMPTES) as Visiteur[]).map(
  (visiteur) => ({
    visiteur,
    compte: COMPTES[visiteur],
    chemins: pages
      .filter((page) => page.visiteur === visiteur)
      .map(({ chemin }) => chemin),
  }),
)

export type PagesDUnVisiteur = (typeof pagesParVisiteur)[number]

export const comptesNecessaires = Object.values(COMPTES).flatMap((compte) =>
  compte === null ? [] : [compte.id],
)

const routeDuFichier = (fichier: string): string =>
  `/${fichier
    .split('/')
    .slice(2, -1)
    .filter((segment) => !/^\(.*\)$/.test(segment))
    .join('/')}`

export const routesOubliees = (
  fichiers: readonly string[],
): readonly string[] => {
  const connues = new Set([
    ...pages.map(({ route }) => route),
    ...SANS_CONTROLE_DE_PAGE,
  ])
  return [...new Set(fichiers.map(routeDuFichier))].filter(
    (route) => !connues.has(route),
  )
}
