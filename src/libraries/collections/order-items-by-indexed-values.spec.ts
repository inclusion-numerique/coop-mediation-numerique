import { describe, expect, it } from 'vitest'
import { orderItemsByIndexedValues } from './order-items-by-indexed-values'

describe('ordonner des éléments selon une liste d’identifiants', () => {
  it('range les éléments dans l’ordre des identifiants', () => {
    expect(
      orderItemsByIndexedValues(
        [{ id: 'b' }, { id: 'c' }, { id: 'a' }],
        ['a', 'b', 'c'],
      ),
    ).toStrictEqual([{ id: 'a' }, { id: 'b' }, { id: 'c' }])
  })

  it('ignore un identifiant sans élément', () => {
    expect(
      orderItemsByIndexedValues([{ id: 2 }, { id: 1 }], [1, 3, 2]),
    ).toStrictEqual([{ id: 1 }, { id: 2 }])
  })

  it('refuse un élément absent de la liste d’identifiants', () => {
    expect(() =>
      orderItemsByIndexedValues<{ id: string }, string>(
        [{ id: 'a' }, { id: 'z' }],
        ['a'],
      ),
    ).toThrow('Item with id z not found in search results')
  })
})
