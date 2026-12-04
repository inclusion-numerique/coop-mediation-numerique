import { describe, expect, it } from 'vitest'
import { gestionDesOrganisations } from './gestion-des-organisations.transfer'

describe('gestion des organisations ProConnect', () => {
  it.each([
    {
      federation: 'fca.integ01.dev-agentconnect.fr',
      page: 'https://identite-sandbox.proconnect.gouv.fr/manage-organizations',
    },
    {
      federation: 'auth.agentconnect.gouv.fr',
      page: 'https://identite.proconnect.gouv.fr/manage-organizations',
    },
  ])(
    'mène vers $page depuis la fédération $federation',
    ({ federation, page }) => {
      expect(gestionDesOrganisations(federation)).toBe(page)
    },
  )
})
