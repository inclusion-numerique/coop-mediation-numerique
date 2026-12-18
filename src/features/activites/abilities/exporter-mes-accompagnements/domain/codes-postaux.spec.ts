import { describe, expect, it } from 'vitest'
import { CodesPostaux } from './codes-postaux'

describe('codes postaux', () => {
  it.each<string>(['69002', '45100,45000', '06100, 06000, 06200'])(
    'accepte « %s »',
    (valeur) => {
      expect(CodesPostaux.safe(valeur)).toBe(valeur)
    },
  )

  it.each<string>(['', ' ', '6900', 'Lyon'])('refuse « %s »', (valeur) => {
    expect(CodesPostaux.safe(valeur)).toBeNull()
  })

  it('retire les espaces autour des codes postaux', () => {
    expect(CodesPostaux.safe(' 69002 ')).toBe('69002')
  })

  it('accepte des espaces avant la virgule', () => {
    expect(CodesPostaux.safe('45100 ,45000')).toBe('45100 ,45000')
  })

  it.each<string>(['69002x', 'x69002'])(
    'refuse « %s » qui déborde d’un code postal',
    (valeur) => {
      expect(CodesPostaux.safe(valeur)).toBeNull()
    },
  )
})
