import { describe, expect, it } from 'vitest'
import { departementsRegionByCode } from './departements-region'

describe('région des départements', () => {
  it.each([
    {
      code: '01',
      departement: { code: '01', nom: 'Ain', region: 'Auvergne-Rhône-Alpes' },
    },
    {
      code: '2A',
      departement: { code: '2A', nom: 'Corse-du-Sud', region: 'Corse' },
    },
    {
      code: '974',
      departement: { code: '974', nom: 'La Réunion', region: 'La Réunion' },
    },
    {
      code: '976',
      departement: { code: '976', nom: 'Mayotte', region: 'Mayotte' },
    },
  ])('donne la région du département $code', ({ code, departement }) => {
    expect(departementsRegionByCode.get(code)).toEqual(departement)
  })

  it('compte les départements de métropole et d’outre-mer', () => {
    expect(departementsRegionByCode.size).toBe(101)
  })

  it.each(['975', '977', '978', '984', '986', '987', '988', '989'])(
    'ignore la collectivité d’outre-mer %s',
    (code) => {
      expect(departementsRegionByCode.get(code)).toBeUndefined()
    },
  )
})
