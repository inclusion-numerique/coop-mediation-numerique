import '@testing-library/cypress/add-commands'
import { evitementManquant } from '@e2e/support/accessibilite'
import { appUrl } from '@e2e/support/helpers'
import type { CreateUserInput } from '@e2e/tasks/handlers/user.tasks'
import type { Tasks as CustomTasks } from '@e2e/tasks/tasks'
import 'cypress-file-upload'

// ***********************************************
// This example commands.ts shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })

/**
 * Adding superjson serialization and typescript typing to cy.task
 */
Cypress.Commands.add(
  'execute',
  <T extends keyof CustomTasks>(
    task: T,
    parameters: Parameters<CustomTasks[T]>[0],
    options?: Partial<Cypress.Loggable & Cypress.Timeoutable>,
  ) => cy.task(task, parameters, options),
)

Cypress.Commands.add('signin', ({ email }: { email: string }) =>
  cy.execute('createSession', { email }).then((session) => {
    cy.log('Signin session', session)
    cy.setCookie('next-auth.session-token', session.sessionToken)
    return cy.wrap(session.sessionToken)
  }),
)

Cypress.Commands.add('logout', () => cy.clearCookie('next-auth.session-token'))

Cypress.Commands.add('createUserAndSignin', (user: CreateUserInput) => {
  cy.task('createUser', user)
  return cy.signin(user)
})

Cypress.Commands.add('createUser', (user: CreateUserInput) => {
  cy.task('createUser', user)
})

Cypress.Commands.add('createCoordinateurFor', (user: { email: string }) => {
  cy.task('createCoordinateurFor', user)
})

Cypress.Commands.add('dsfrStylesShouldBeLoaded', () => {
  cy.get('body').should(
    'have.css',
    'font-family',
    'Marianne, arial, sans-serif',
  )
  cy.get('body').should('have.css', 'color', 'rgb(58, 58, 58)')
})

const attendreLaFinDuChargement = (win: Window) =>
  new Cypress.Promise<void>((resolve) => {
    const auRepos = () =>
      win.requestIdleCallback(() => resolve(), { timeout: 2000 })
    if (win.document.readyState === 'complete') {
      auRepos()
      return
    }
    win.addEventListener('load', auRepos, { once: true })
  })

Cypress.Commands.add('dsfrShouldBeStarted', () => {
  cy.get('html', { timeout: 15_000 }).should('have.attr', 'data-fr-js', 'true')
  cy.document({ log: false, timeout: 15_000 }).should((document) =>
    expect(evitementManquant(document)).to.deep.equal([]),
  )
  cy.window({ log: false }).then(attendreLaFinDuChargement)
})

Cypress.Commands.add('dsfrModalsShouldBeBound', () => {
  cy.get('dialog.fr-modal').each((modal) => {
    // TODO There is a regression in the current version of dsfr where this is not sufficient and needs a timeout
    cy.wrap(modal).should('have.attr', 'data-fr-js-modal', 'true')
    cy.wait(120)
  })
})
Cypress.Commands.add('dsfrCollapsesShouldBeBound', () => {
  cy.get('.fr-collapse').each((modal) => {
    // TODO There is a regression in the current version of dsfr where this is not sufficient and needs a timeout
    cy.wrap(modal).should('have.attr', 'data-fr-js-collapse', 'true')
    cy.wait(120)
  })
})
Cypress.Commands.add('testId', (testId: string) =>
  cy.get(`[data-testid="${testId}"]`),
)

Cypress.Commands.add('getToast', (contains: string | RegExp) =>
  cy.findAllByRole('status').contains(contains),
)

// From https://github.com/cypress-io/cypress/issues/877
Cypress.Commands.add(
  'positionToViewport',
  (
    testId: string,
    position: 'inside' | 'above' | 'below' | 'left' | 'right',
  ) => {
    cy.testId(testId).then(($element) => {
      const height = Cypress.$(cy.state('window')).height()
      const width = Cypress.$(cy.state('window')).width()
      const [element] = $element.toArray()
      if (element === undefined) {
        throw new Error(`${testId} introuvable`)
      }
      const rect = element.getBoundingClientRect()

      expect(height).to.be.a('number', 'Window height not available')
      expect(width).to.be.a('number', 'Window width not available')
      if (!(height && width)) {
        return
      }

      switch (position) {
        case 'inside': {
          expect(rect.top + rect.height / 2).to.be.greaterThan(0)
          expect(rect.top + rect.height / 2).to.be.lessThan(height)
          expect(rect.left + rect.width / 2).to.be.greaterThan(0)
          expect(rect.left + rect.width / 2).to.be.lessThan(width)

          break
        }
        case 'above': {
          expect(rect.top + rect.height / 2).to.be.lessThan(0)

          break
        }
        case 'below': {
          expect(rect.top + rect.height / 2).to.be.greaterThan(height)

          break
        }
        case 'left': {
          expect(rect.left + rect.width / 2).to.be.lessThan(0)

          break
        }
        case 'right': {
          expect(rect.left + rect.width / 2).to.be.greaterThan(width)

          break
        }
        default:
      }
    })
  },
)
Cypress.Commands.add(
  'appUrlShouldBe',
  (url: string, options?: { timeout?: number }) => {
    cy.url(options).should('equal', appUrl(url))
  },
)

Cypress.Commands.add('allowNextRedirectException', () => {
  Cypress.on('uncaught:exception', (error) => {
    if (error.message.includes('NEXT_REDIRECT')) {
      return false
    }
    return true
  })
})

declare global {
  namespace Cypress {
    interface Chainable {
      execute<T extends keyof CustomTasks>(
        name: T,
        parameters: Parameters<CustomTasks[T]>[0],
      ): Chainable<Awaited<ReturnType<CustomTasks[T]>>>

      createUserAndSignin(user: CreateUserInput): Chainable<string>

      createUser(user: CreateUserInput): Chainable<void>

      createCoordinateurFor(user: { email: string }): Chainable<void>

      signin(user: { email: string }): Chainable<string>

      logout(): Chainable<null>

      dsfrStylesShouldBeLoaded(): Chainable<void>

      dsfrShouldBeStarted(): Chainable<void>

      dsfrModalsShouldBeBound(): Chainable<void>

      dsfrCollapsesShouldBeBound(): Chainable<void>

      testId(testId: string): Chainable<JQuery<HTMLElement>>

      removeHover(): Chainable<JQuery<HTMLElement>>

      getToast(contains: string | RegExp): Chainable<JQuery<HTMLElement>>

      positionToViewport(
        testId: string,
        position: 'inside' | 'above' | 'below' | 'left' | 'right',
      ): Chainable<void>

      state(type: string): Chainable<unknown>

      appUrlShouldBe(
        url: string,
        options?: { timeout?: number },
      ): Chainable<void>

      allowNextRedirectException(): Chainable<void>

      //       drag(subject: string, options?: Partial<TypeOptions>): Chainable<Element>
      //       dismiss(subject: string, options?: Partial<TypeOptions>): Chainable<Element>
      //       visit(originalFn: CommandOriginalFn, url: string, options: Partial<VisitOptions>): Chainable<Element>
    }
  }
}
