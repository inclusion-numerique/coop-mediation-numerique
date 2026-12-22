import { controlerLAccessibilite } from './accessibilite'
import { appUrl } from './helpers'
import {
  comptesNecessaires,
  PARTAGE,
  type PagesDUnVisiteur,
} from './pages-controlees'

const controlerLaPage = (chemin: string) =>
  it(chemin, () => {
    cy.visit(appUrl(chemin))
    cy.dsfrShouldBeStarted()
    controlerLAccessibilite()
  })

export const controlerLesPages = (visiteurs: readonly PagesDUnVisiteur[]) => {
  before(() => {
    cy.execute('preparerLesPersonas', { ids: comptesNecessaires })
    cy.execute('partagerLesStatistiques', PARTAGE)
  })

  visiteurs.map(({ visiteur, compte, chemins }) =>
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
}
