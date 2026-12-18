import { describe, expect, it } from 'vitest'
import {
  clientDesCommunes,
  communesDeResidence,
  communesParCode,
} from './communes.query'

describe('communes du découpage administratif', () => {
  it.each([
    {
      cas: 'une commune à plusieurs codes postaux',
      code: '39274',
      commune: {
        codeInsee: '39274',
        nom: 'Lajoux',
        codePostal: '01410, 39310',
      },
    },
    {
      cas: 'une commune à un seul code postal',
      code: '01082',
      commune: { codeInsee: '01082', nom: 'Chanay', codePostal: '01420' },
    },
    {
      cas: 'un arrondissement municipal',
      code: '69383',
      commune: {
        codeInsee: '69383',
        nom: 'Lyon 3e Arrondissement',
        codePostal: '69003',
      },
    },
    {
      cas: 'une commune déléguée, avec les codes postaux de sa commune nouvelle',
      code: '01330',
      commune: { codeInsee: '01330', nom: 'Ruffieu', codePostal: '01260' },
    },
    {
      cas: 'une commune absente du Code officiel géographique de 2024',
      code: '15031',
      commune: { codeInsee: '15031', nom: 'Celles', codePostal: '15170' },
    },
    {
      cas: 'une commune associée, avec les codes postaux de sa commune de rattachement',
      code: '01120',
      commune: { codeInsee: '01120', nom: 'Cordieux', codePostal: '01120' },
    },
    {
      cas: 'la commune nouvelle plutôt que la commune déléguée qui partage son code',
      code: '01015',
      commune: {
        codeInsee: '01015',
        nom: 'Arboys en Bugey',
        codePostal: '01300',
      },
    },
    {
      cas: 'une commune sans code postal',
      code: '98412',
      commune: {
        codeInsee: '98412',
        nom: 'Archipel des Kerguelen',
        codePostal: '',
      },
    },
  ])('trouve $cas', ({ code, commune }) => {
    expect(communesParCode().get(code)).toEqual(commune)
  })

  it('cherche une commune par son code INSEE', () => {
    expect(clientDesCommunes().findCommuneByInsee('01082')).toEqual({
      codeInsee: '01082',
      nom: 'Chanay',
      codePostal: '01420',
    })
  })

  it.each([
    { cas: 'une commune découpée en arrondissements', code: '75056' },
    { cas: 'un code inconnu', code: '99999' },
  ])('ne trouve pas $cas', ({ code }) => {
    expect(clientDesCommunes().findCommuneByInsee(code)).toBeNull()
  })
})

describe('communes de résidence du découpage administratif', () => {
  it('comptent les communes actuelles, les arrondissements municipaux à la place de Paris, Lyon et Marseille', () => {
    expect(communesDeResidence()).toHaveLength(35_011)
  })

  it('contiennent un arrondissement municipal', () => {
    expect(communesDeResidence()).toContainEqual({
      codeInsee: '69383',
      nom: 'Lyon 3e Arrondissement',
      codePostal: '69003',
    })
  })

  it('ne contiennent pas une commune découpée en arrondissements', () => {
    expect(
      communesDeResidence().find(({ codeInsee }) => codeInsee === '69123'),
    ).toBeUndefined()
  })

  it('ne contiennent pas une commune déléguée', () => {
    expect(
      communesDeResidence().find(({ codeInsee }) => codeInsee === '01330'),
    ).toBeUndefined()
  })
})
