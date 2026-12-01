import { EmailSigninForm } from './EmailSigninForm'

const monter = () => cy.mount(<EmailSigninForm callbackUrl="/coop" />)

const champEmail = () => cy.get('#signin-with-email input')

describe('<EmailSigninForm />', () => {
  it('signale un email manquant en quittant le champ vide', () => {
    monter()

    champEmail().focus().blur()

    cy.get('#signin-with-email').should(
      'contain.text',
      'Veuillez renseigner votre email',
    )
  })

  it('signale un email invalide en quittant le champ', () => {
    monter()

    champEmail().type('marc').blur()

    cy.get('#signin-with-email').should(
      'contain.text',
      'Merci de renseigner un email valide',
    )
  })

  it("n'affiche pas d'erreur tant que le champ n'a pas été quitté", () => {
    monter()

    champEmail().type('marc')

    cy.get('#signin-with-email .fr-error-text').should('not.exist')
  })

  it('signale un email manquant à la soumission', () => {
    monter()

    cy.get('#signin-with-email button[type="submit"]').click()

    cy.get('#signin-with-email').should(
      'contain.text',
      'Veuillez renseigner votre email',
    )
  })

  it('revalide le champ à la frappe après une soumission refusée', () => {
    monter()

    cy.get('#signin-with-email button[type="submit"]').click()
    champEmail().type('marc')

    cy.get('#signin-with-email').should(
      'contain.text',
      'Merci de renseigner un email valide',
    )
  })

  it("retient l'email saisi à la soumission pour la page de vérification", () => {
    monter()

    champEmail().type('marc@example.fr')
    cy.get('#signin-with-email button[type="submit"]').click()

    cy.getCookie('email-signin').should(
      'have.property',
      'value',
      'marc@example.fr',
    )
  })
})
