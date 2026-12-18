const violations: string[] = []

const decrire = ({
  effectiveDirective,
  blockedURI,
  sourceFile,
  lineNumber,
}: SecurityPolicyViolationEvent): string =>
  `${effectiveDirective} ${blockedURI || 'en ligne'} (${sourceFile || 'page'}:${lineNumber})`

const retenirSiBloquee = (evenement: SecurityPolicyViolationEvent): void => {
  if (evenement.disposition === 'enforce') {
    violations.push(decrire(evenement))
  }
}

Cypress.on('window:before:load', (fenetre) =>
  fenetre.addEventListener('securitypolicyviolation', retenirSiBloquee),
)

beforeEach(() => {
  violations.splice(0)
})

afterEach(() => {
  cy.then(() => expect(violations).to.deep.equal([]))
})
