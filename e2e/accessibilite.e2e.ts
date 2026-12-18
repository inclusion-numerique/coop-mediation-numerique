import {
  defautsDAccessibilite,
  defautsSurPetitEcran,
} from '@e2e/support/accessibilite'
import { appUrl } from '@e2e/support/helpers'
import {
  comptesNecessaires,
  PARTAGE,
  pagesParVisiteur,
  routesOubliees,
} from '@e2e/support/pages-controlees'

const controlerLaPage = (chemin: string) =>
  it(chemin, () => {
    cy.visit(appUrl(chemin))
    cy.dsfrShouldBeStarted()
    defautsDAccessibilite().should('deep.equal', [])

    cy.viewport(320, 800)
    defautsSurPetitEcran().should('deep.equal', [])
  })

describe('Les pages restent accessibles', () => {
  before(() => {
    cy.execute('preparerLesPersonas', { ids: comptesNecessaires })
    cy.execute('partagerLesStatistiques', PARTAGE)
  })

  pagesParVisiteur.map(({ visiteur, compte, chemins }) =>
    describe(`en tant que ${visiteur}`, () => {
      beforeEach(() => {
        if (compte === null) {
          cy.logout()
        } else {
          cy.signin(compte)
        }
      })

      chemins.map(controlerLaPage)
    }),
  )

  it('Toute nouvelle page est contrôlée, ou écartée explicitement', () => {
    cy.execute('listerLesFichiersDePage', undefined).then((fichiers) =>
      expect(routesOubliees(fichiers)).to.deep.equal([]),
    )
  })
})
