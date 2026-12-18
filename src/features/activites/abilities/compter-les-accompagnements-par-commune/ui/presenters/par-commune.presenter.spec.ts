import { describe, expect, it } from 'vitest'
import { Commune, Effectif } from '../../../../domain'
import { parCommunePresentes } from './par-commune.presenter'

describe('accompagnements par commune', () => {
  it('présente chaque commune avec sa part', () => {
    expect(
      parCommunePresentes([
        {
          commune: {
            type: 'Renseignee',
            commune: Commune({
              nom: 'Lyon',
              codePostal: '69001',
              codeInsee: '69381',
            }),
          },
          nombre: Effectif(3),
        },
        { commune: { type: 'NonCommuniquee' }, nombre: Effectif(1) },
      ]),
    ).toEqual([
      {
        commune: 'Lyon',
        codePostal: '69001',
        codeInsee: '69381',
        count: 3,
        label: 'Lyon · 69001',
        proportion: 75,
      },
      {
        commune: null,
        codePostal: null,
        codeInsee: null,
        count: 1,
        label: 'Non communiqué',
        proportion: 25,
      },
    ])
  })
})
