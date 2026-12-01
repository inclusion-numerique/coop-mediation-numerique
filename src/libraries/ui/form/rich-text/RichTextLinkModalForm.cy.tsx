import { RichTextarea } from '@/libraries/ui/primitives'

const lienExistant = 'https://coop-numerique.anct.gouv.fr'

const monterAvecUnLien = () =>
  cy.mount(
    <form>
      <RichTextarea
        id="texte"
        name="texte"
        value={`<p><a href="${lienExistant}">La Coop</a></p>`}
      />
    </form>,
  )

const ouvrirLaModaleDuLien = () => {
  cy.get('#texte a').click()
  cy.get('[data-testid="Lien-button"]').click()
}

const modale = () => cy.get('#rich-input-form-link-config')

const champDuLien = () => modale().find('input')

describe('<RichTextLinkModalForm />', () => {
  it('propose le lien existant pour le modifier', () => {
    monterAvecUnLien()

    ouvrirLaModaleDuLien()

    champDuLien().should('have.value', lienExistant)
  })

  it('signale un lien invalide à la soumission', () => {
    monterAvecUnLien()
    ouvrirLaModaleDuLien()

    champDuLien().clear().type('coop')
    modale().contains('button', 'Modifier').click()

    modale().should('contain.text', 'Veuillez renseigner un lien valide')
  })

  it('signale un lien vidé à la soumission', () => {
    monterAvecUnLien()
    ouvrirLaModaleDuLien()

    champDuLien().clear()
    modale().contains('button', 'Modifier').click()

    modale().should('contain.text', 'Veuillez renseigner un lien valide')
  })

  it('remplace le lien à la soumission', () => {
    monterAvecUnLien()
    ouvrirLaModaleDuLien()

    champDuLien().clear().type('https://inclusion-numerique.anct.gouv.fr')
    modale().contains('button', 'Modifier').click()

    cy.get('#texte a').should(
      'have.attr',
      'href',
      'https://inclusion-numerique.anct.gouv.fr',
    )
  })

  it('retire le lien', () => {
    monterAvecUnLien()
    ouvrirLaModaleDuLien()

    modale().contains('button', 'Supprimer le lien').click()

    cy.get('#texte a').should('not.exist')
  })
})
