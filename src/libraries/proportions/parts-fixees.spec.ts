import { describe, expect, it } from 'vitest'
import { partsFixees } from './parts-fixees'

const LIBELLES = { a: 'Premier', b: 'Second' }

describe('parts fixées', () => {
  it('donne à chaque valeur son libellé, son nombre et sa proportion', () => {
    expect(partsFixees(['a', 'b'], LIBELLES, [1, 3])).toStrictEqual([
      { value: 'a', label: 'Premier', count: 1, proportion: 25 },
      { value: 'b', label: 'Second', count: 3, proportion: 75 },
    ])
  })

  it('compte zéro pour une valeur sans nombre', () => {
    expect(partsFixees(['a', 'b'], LIBELLES)).toStrictEqual([
      { value: 'a', label: 'Premier', count: 0, proportion: 0 },
      { value: 'b', label: 'Second', count: 0, proportion: 0 },
    ])
  })
})
