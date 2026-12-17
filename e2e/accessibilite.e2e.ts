import {
  defautsDAccessibilite,
  defautsSurPetitEcran,
} from '@e2e/support/accessibilite'
import { appUrl } from '@e2e/support/helpers'
import { administrateur } from '@/features/utilisateurs/fixtures/administrateur'
import { coordinateurInscritAvecTout } from '@/features/utilisateurs/fixtures/coordinateurs/coordinateur-inscrit-avec-tout'
import {
  mediateurAvecActivite,
  mediateurAvecActiviteMediateurId,
} from '@/features/utilisateurs/fixtures/mediateurs/mediateur-avec-activite'
import { mediateurInscription } from '@/features/utilisateurs/fixtures/mediateurs/mediateur-inscription'

const partage = '6f0d6f0e-5c1c-4a52-9d0b-2a4f5d9d7c11'

const echantillon = [
  {
    visiteur: 'public',
    connecter: () => cy.logout(),
    chemins: [
      '/',
      '/connexion',
      '/mentions-legales',
      '/accessibilite',
      '/plan-du-site',
      '/confidentialite',
      '/statistiques',
      `/statistiques/${partage}`,
    ],
  },
  {
    visiteur: 'médiateur en cours d’inscription',
    connecter: () => cy.signin(mediateurInscription),
    chemins: ['/inscription/choisir-role', '/inscription/recapitulatif'],
  },
  {
    visiteur: 'médiateur',
    connecter: () => cy.signin(mediateurAvecActivite),
    chemins: [
      '/en-savoir-plus',
      '/coop',
      '/coop/mes-statistiques',
      '/coop/mes-activites',
      '/coop/mes-activites/tableau',
      '/coop/mes-beneficiaires',
      '/coop/mes-activites/cra/individuel',
      '/coop/mes-beneficiaires/nouveau',
      '/coop/mes-beneficiaires/importer',
      '/coop/mon-reseau/75/acteurs',
      '/coop/lieux-activite/creer',
    ],
  },
  {
    visiteur: 'coordinateur',
    connecter: () => cy.signin(coordinateurInscritAvecTout),
    chemins: ['/coop/mes-activites/cra/partenariat', '/coop/mon-equipe'],
  },
  {
    visiteur: 'administrateur',
    connecter: () => cy.signin(administrateur),
    chemins: ['/administration/utilisateurs', '/administration/lieux-activite'],
  },
]

const pages = echantillon.flatMap(({ visiteur, connecter, chemins }) =>
  chemins.map((chemin) => ({ visiteur, connecter, chemin })),
)

const controlerLaPage = ({
  visiteur,
  connecter,
  chemin,
}: (typeof pages)[number]) => {
  it(`${chemin}, en tant que ${visiteur}`, () => {
    connecter()
    cy.visit(appUrl(chemin))
    cy.dsfrShouldBeStarted()

    defautsDAccessibilite().should('deep.equal', [])
  })

  it(`${chemin} à 320 px, en tant que ${visiteur}`, () => {
    cy.viewport(320, 800)
    connecter()
    cy.visit(appUrl(chemin))
    cy.dsfrShouldBeStarted()

    defautsSurPetitEcran().should('deep.equal', [])
  })
}

describe('Les pages de l’échantillon RGAA restent accessibles', () => {
  before(() => {
    cy.execute('preparerLesPersonas', {
      ids: [
        administrateur.id,
        mediateurAvecActivite.id,
        mediateurInscription.id,
        coordinateurInscritAvecTout.id,
      ],
    })
    cy.execute('partagerLesStatistiques', {
      id: partage,
      mediateurId: mediateurAvecActiviteMediateurId,
    })
  })

  pages.map(controlerLaPage)
})
