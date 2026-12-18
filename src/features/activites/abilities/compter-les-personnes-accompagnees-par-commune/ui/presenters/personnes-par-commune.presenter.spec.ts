import { describe, expect, it } from 'vitest'
import { Commune, Effectif } from '../../../../domain'
import { personnesParCommunePresentees } from './personnes-par-commune.presenter'

describe('personnes accompagnées par commune', () => {
  it('présente chaque commune où des personnes sont accompagnées, avec sa part', () => {
    expect(
      personnesParCommunePresentees([
        {
          commune: {
            type: 'Renseignee',
            commune: Commune({
              nom: 'Lyon',
              codePostal: '69001',
              codeInsee: '69381',
            }),
          },
          nombre: Effectif(1),
        },
        { commune: { type: 'NonCommuniquee' }, nombre: Effectif(3) },
        {
          commune: {
            type: 'Renseignee',
            commune: Commune({
              nom: 'Bron',
              codePostal: '69500',
              codeInsee: '69029',
            }),
          },
          nombre: Effectif(0),
        },
      ]),
    ).toEqual([
      {
        nom: 'Lyon',
        codeInsee: '69381',
        codePostal: '69001',
        count: 1,
        label: 'Lyon\u00a0·\u00a069001',
        proportion: 25,
      },
      {
        nom: null,
        codeInsee: null,
        codePostal: null,
        count: 3,
        label: 'Non communiqué',
        proportion: 75,
      },
    ])
  })
})
