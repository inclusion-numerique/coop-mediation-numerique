import { register as registerCypressGrep } from '@cypress/grep'
import 'cypress-axe'
import 'cypress-real-events/support'
import './commands'
import './politique-de-securite'

registerCypressGrep()

beforeEach(() =>
  Cypress.automation('remote:debugger:protocol', {
    command: 'Emulation.setEmulatedMedia',
    params: { features: [{ name: 'prefers-color-scheme', value: 'light' }] },
  }),
)
