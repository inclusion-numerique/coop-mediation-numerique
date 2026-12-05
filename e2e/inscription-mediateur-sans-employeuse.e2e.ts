import { appUrl } from '@e2e/support/helpers'
import { cheminDeLEtape } from '@/features/inscription/ui/presenters/chemin-de-l-etape.presenter'
import { mediateurSansEmployeuseInscription } from '@/features/utilisateurs/fixtures/mediateurs/mediateur-sans-employeuse-inscription'
import { executeInscriptionFlow } from './support/execute-inscription-flow'

describe("ETQ médiateur sans employeuse, je la renseigne dans ProConnect pendant l'inscription", () => {
  beforeEach(() => {
    cy.execute('preparerLesPersonas', {
      ids: [mediateurSansEmployeuseInscription.id],
    })
  })

  it('ETQ Médiateur sans employeuse, je suis invité à la renseigner dans ProConnect et je ne peux pas poursuivre sans elle', () => {
    executeInscriptionFlow({
      signin: true,
      user: mediateurSansEmployeuseInscription,
      expectSuccessToast: false,
      expectedSteps: [
        {
          step: 'choisir-role',
          role: 'Mediateur',
          acceptCgu: true,
        },
        {
          step: 'verifier-informations',
          accept: true,
          check: () => {
            cy.get('main')
              .contains('Ma structure employeuse')
              .should('not.exist')
          },
        },
        {
          step: 'renseigner-structure-employeuse',
          check: () => {
            cy.contains('Renseignez votre structure employeuse').should(
              'be.visible',
            )
            cy.contains('Étape 2 sur 3').should('be.visible')
            cy.contains(
              'button',
              'Renseigner ma structure dans ProConnect',
            ).should('be.visible')
          },
        },
      ],
    })

    cy.visit(appUrl(cheminDeLEtape('lieux-activite')))

    cy.appUrlShouldBe(cheminDeLEtape('renseigner-structure-employeuse'))
  })
})
