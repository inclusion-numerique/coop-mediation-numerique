import { describe, expect, it } from 'vitest'
import { participantsAnonymesDefault } from './participants-anonymes.form-data'
import { craCollectifDefaultValues } from './valeurs-par-defaut-du-cra-collectif.form-data'

describe('valeurs par défaut d’un atelier collectif', () => {
  it('part d’aucun participant', () => {
    expect(craCollectifDefaultValues({})).toEqual({
      participantsAnonymes: participantsAnonymesDefault,
      participants: [],
    })
  })

  it('complète les participants anonymes de l’adresse et écarte les participants sans identifiant', () => {
    expect(
      craCollectifDefaultValues({
        participantsAnonymes: { total: 3 },
        participants: [{ id: 'e0000000-0000-4000-8000-000000000001' }, {}],
      }),
    ).toEqual({
      participantsAnonymes: { ...participantsAnonymesDefault, total: 3 },
      participants: [{ id: 'e0000000-0000-4000-8000-000000000001' }],
    })
  })
})
