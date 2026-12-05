import { describe, expect, it } from 'vitest'
import { modificationDansProConnectProposee } from './modification-dans-proconnect.presenter'

describe('modification de la structure dans ProConnect', () => {
  it.each([
    {
      cas: 'est proposée hors contrat de conseiller numérique',
      conseillerNumerique: false,
      proposee: true,
    },
    {
      cas: 'n’est pas proposée à un conseiller numérique sous contrat, dont le contrat fixe la structure',
      conseillerNumerique: true,
      proposee: false,
    },
  ])('$cas', ({ conseillerNumerique, proposee }) => {
    expect(modificationDansProConnectProposee({ conseillerNumerique })).toBe(
      proposee,
    )
  })
})
