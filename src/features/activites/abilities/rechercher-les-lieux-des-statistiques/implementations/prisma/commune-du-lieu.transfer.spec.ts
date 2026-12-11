import { describe, expect, it } from 'vitest'
import { communesDesLieux } from './commune-du-lieu.transfer'

describe('communes des lieux lues en base', () => {
  it('lit une commune complète', () => {
    expect(
      communesDesLieux([
        { code_insee: '69381', nom: 'Lyon', code_postal: '69001' },
      ]),
    ).toEqual([
      {
        genre: 'Commune',
        commune: { nom: 'Lyon', codePostal: '69001', codeInsee: '69381' },
      },
    ])
  })

  it.each([
    ['nom', { code_insee: '80021', nom: null, code_postal: '80000' }],
    ['code postal', { code_insee: '80021', nom: 'Amiens', code_postal: null }],
  ])('ne propose pas une commune sans %s', (_, ligne) => {
    expect(communesDesLieux([ligne])).toEqual([])
  })

  it.each([
    ['code postal', { code_insee: '80021', nom: 'Amiens', code_postal: '800' }],
    ['code INSEE', { code_insee: '8002', nom: 'Amiens', code_postal: '80000' }],
  ])('refuse une commune au %s illisible', (_, ligne) => {
    expect(() => communesDesLieux([ligne])).toThrow()
  })
})
