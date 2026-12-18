import { describe, expect, it } from 'vitest'
import { serializeApiRequestParams } from '@/libraries/json-api/serialize-api-request-params'

describe('serializeApiRequestParams', () => {
  it('sérialise un objet à plat, ses objets imbriqués et ses listes', () => {
    expect(
      serializeApiRequestParams({
        page: 2,
        filter: { from: '2022', items: [1, 4, 5] },
      }),
    ).toBe('page=2&filter[from]=2022&filter[items]=1,4,5')
  })

  it('sérialise un objet vide en une chaîne vide', () => {
    expect(serializeApiRequestParams({})).toBe('')
  })

  it('ignore les valeurs nulles ou absentes', () => {
    expect(serializeApiRequestParams({ a: null, b: undefined, c: 1 })).toBe(
      'c=1',
    )
  })

  it('garde les valeurs fausses qui ne sont pas absentes', () => {
    expect(serializeApiRequestParams({ a: false, b: 0, c: '' })).toBe(
      'a=false&b=0&c=',
    )
  })

  it('encode les caractères réservés', () => {
    expect(serializeApiRequestParams({ q: 'a b&c' })).toBe('q=a%20b%26c')
  })

  it('encode chaque élément d’une liste', () => {
    expect(serializeApiRequestParams({ q: ['a,b', 'c d'] })).toBe(
      'q=a%2Cb,c%20d',
    )
  })

  it('retire d’une liste ses éléments nuls ou absents', () => {
    expect(serializeApiRequestParams({ a: [1, null, undefined, 2] })).toBe(
      'a=1,2',
    )
  })

  it('omet une liste vide', () => {
    expect(serializeApiRequestParams({ a: [], b: 1 })).toBe('b=1')
  })

  it('omet une liste qui ne contient que des valeurs absentes', () => {
    expect(serializeApiRequestParams({ a: [null, undefined], b: 1 })).toBe(
      'b=1',
    )
  })

  it('sérialise chaque objet d’une liste entre crochets', () => {
    expect(serializeApiRequestParams({ a: [{ b: 1 }, { b: 2 }] })).toBe(
      '[a][b]=1&[a][b]=2',
    )
  })

  it('sérialise une à une les valeurs d’une liste qui mêle objets et scalaires', () => {
    expect(serializeApiRequestParams({ a: [{ b: 1 }, 2, null] })).toBe(
      '[a][b]=1&[a]=2',
    )
  })

  it('sérialise une liste de listes', () => {
    expect(serializeApiRequestParams({ a: [[1, 2]] })).toBe('[a]=1,2')
  })

  it('sérialise les objets imbriqués sur plusieurs niveaux', () => {
    expect(serializeApiRequestParams({ a: { b: { c: 1 } } })).toBe('a[b][c]=1')
  })

  it('nomme les champs d’un objet sans clé par leur seule clé', () => {
    expect(serializeApiRequestParams({ '': { b: 1 } })).toBe('b=1')
  })
})
