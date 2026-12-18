import { appUrl } from '@e2e/support/helpers'
import {
  ecouterLaMesureDAudience,
  evenementsMesures,
  valeursPersonnellesMesurees,
} from '@e2e/support/mesure-d-audience'
import { mediateurAvecActivite } from '@/features/utilisateurs/fixtures/mediateurs/mediateur-avec-activite'

describe('ETQ Mediateur, je peux créer un CRA individuel', () => {
  before(() => {
    cy.execute('preparerLesPersonas', { ids: [mediateurAvecActivite.id] })
  })

  it('Je peux renseigner un CRA individuel à distance', () => {
    const commandesMesurees = ecouterLaMesureDAudience()
    cy.signin(mediateurAvecActivite)

    cy.visit(appUrl('/coop/mes-activites/cra/individuel'))

    cy.dsfrShouldBeStarted()

    cy.findByRole('button', { name: 'Lier à un bénéficiaire' }).click()
    cy.findByPlaceholderText(
      'Rechercher parmi vos bénéficiaires enregistrés',
    ).type('Jean')
    cy.get('.fr-menu-options__item').contains('Jean Maximal').click()
    cy.findByText('BÉNÉFICIAIRE DE L’ACCOMPAGNEMENT').should('be.visible')

    cy.get('p').contains('Jean Maximal').should('be.visible')

    // select value "60" from the "duree.duree" select
    cy.get('select[name="duree.duree"]').select('60')

    cy.findByLabelText(/À distance/i).click({ force: true })

    cy.findByLabelText(/Pas de matériel/i).click({ force: true })

    cy.findByLabelText(/Bureautique/i).click({ force: true })
    cy.findByLabelText(/Parentalité/i).click({ force: true })

    cy.findByLabelText(/Autonome avec guidage/i).click({ force: true })
    cy.get('button[type="submit"]').contains('Enregistrer l’activité').click()

    cy.appUrlShouldBe('/coop/mes-activites')

    cy.wrap(null).then(() => {
      expect(evenementsMesures(commandesMesurees())).to.deep.include.members([
        ['trackEvent', 'Activity', 'entry_opened', 'individual', undefined],
        ['trackEvent', 'Activity', 'entry_origin', 'manual', undefined],
        ['trackEvent', 'Activity', 'entry_beneficiary', 'followed', undefined],
      ])
      expect(
        valeursPersonnellesMesurees(commandesMesurees(), mediateurAvecActivite),
      ).to.be.empty
    })
  })
})
