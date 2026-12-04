import { describe, expect, it } from 'vitest'
import { versLaGestionDesOrganisations } from './vers-la-gestion-des-organisations.presenter'

describe('vers la gestion des organisations', () => {
  it('passe par la redirection, avec l’adresse ProConnect encodée', () => {
    expect(
      versLaGestionDesOrganisations(
        'https://identite.proconnect.gouv.fr/manage-organizations',
      ),
    ).toBe(
      '/redirection?url=https%3A%2F%2Fidentite.proconnect.gouv.fr%2Fmanage-organizations',
    )
  })
})
