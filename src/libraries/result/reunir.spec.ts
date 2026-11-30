import { describe, expect, it } from 'vitest'
import { failure, success } from './result'
import { reunir } from './reunir'

describe('reunir', () => {
  it('réunit les données de succès dans l’ordre', () => {
    expect(reunir([success(1), success(2)])).toStrictEqual(success([1, 2]))
  })

  it('rend le premier échec', () => {
    expect(reunir([success(1), failure('a'), failure('b')])).toStrictEqual(
      failure('a'),
    )
  })

  it('réunit une liste vide en succès vide', () => {
    expect(reunir([])).toStrictEqual(success([]))
  })
})
