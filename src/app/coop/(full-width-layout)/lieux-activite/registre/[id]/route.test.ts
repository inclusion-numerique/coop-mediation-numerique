import { appUrl } from '@e2e/support/helpers'

const ouvrirLeLieu = (identifiant: string) =>
  cy.request({
    url: appUrl(`/coop/lieux-activite/registre/${identifiant}`),
    followRedirect: false,
    failOnStatusCode: false,
  })

describe('ETQ Visiteur, je retrouve le lieu demandé après ma connexion', () => {
  it('La connexion retient le lieu demandé', () => {
    ouvrirLeLieu('6403').then(({ status, redirectedToUrl }) => {
      expect(status).to.eq(307)
      expect(redirectedToUrl).to.eq(
        appUrl('/connexion?suivant=/coop/lieux-activite/registre/6403'),
      )
    })
  })

  it('Un identifiant invalide mène à une page introuvable', () => {
    ouvrirLeLieu('abc').its('status').should('eq', 404)
  })
})
