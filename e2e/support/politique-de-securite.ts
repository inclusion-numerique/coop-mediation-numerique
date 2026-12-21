const violations: string[] = []

const decrire = ({
  effectiveDirective,
  blockedURI,
  sourceFile,
  lineNumber,
}: SecurityPolicyViolationEvent): string =>
  `${effectiveDirective} ${blockedURI || 'en ligne'} (${sourceFile || 'page'}:${lineNumber})`

const estRetenue = ({
  disposition,
  blockedURI,
}: SecurityPolicyViolationEvent): boolean =>
  disposition === 'enforce' || blockedURI === 'eval'

const retenirSiInterdite = (evenement: SecurityPolicyViolationEvent): void => {
  if (estRetenue(evenement)) {
    violations.push(decrire(evenement))
  }
}

Cypress.on('window:before:load', (fenetre) =>
  fenetre.addEventListener('securitypolicyviolation', retenirSiInterdite),
)

beforeEach(() => {
  violations.splice(0)
})

afterEach(() => {
  cy.then(() => expect(violations).to.deep.equal([]))
})
