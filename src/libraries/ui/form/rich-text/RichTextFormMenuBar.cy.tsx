import { RichTextarea } from '@/libraries/ui/primitives'

const monter = (contenu: string) =>
  cy.mount(<RichTextarea id="texte" name="texte" value={contenu} />)

const selectionnerTout = () =>
  cy.get('#texte .ProseMirror').click().type('{selectall}')

const boutonLien = () => cy.get('[data-testid="Lien-button"]')

describe('<RichTextFormMenuBar />', () => {
  it('active le bouton Lien dès qu’un texte est sélectionné', () => {
    monter('<p>La Coop</p>')

    selectionnerTout()

    boutonLien().should('be.enabled')
  })

  it('pose un lien sur le texte sélectionné par la modale', () => {
    monter('<p>La Coop</p>')
    selectionnerTout()
    boutonLien().click()

    cy.get('#rich-input-form-link-config input').type(
      'https://coop-numerique.anct.gouv.fr',
    )
    cy.get('#rich-input-form-link-config').contains('button', 'Ajouter').click()

    cy.get('#texte a').should(
      'have.attr',
      'href',
      'https://coop-numerique.anct.gouv.fr',
    )
  })

  it('signale le gras du texte où se trouve le curseur', () => {
    monter('<p>Bienvenue</p><p><strong>La Coop</strong></p>')

    cy.get('#texte strong').click()

    cy.get('[data-testid="Gras-button"]').should(
      'have.class',
      'texte-riche__bouton--actif',
    )
  })
})
