import { controlerLesPages } from '@e2e/support/controle-des-pages'
import { pagesParVisiteur, routesOubliees } from '@e2e/support/pages-controlees'

describe('Les pages restent accessibles', () => {
  controlerLesPages(
    pagesParVisiteur.filter(({ visiteur }) => visiteur !== 'mediateur'),
  )

  it('Toute nouvelle page est contrôlée, ou écartée explicitement', () => {
    cy.execute('listerLesFichiersDePage', undefined).then((fichiers) =>
      expect(routesOubliees(fichiers)).to.deep.equal([]),
    )
  })
})
