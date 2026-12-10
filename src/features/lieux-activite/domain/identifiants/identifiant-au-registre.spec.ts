import { describe, expect, it } from 'vitest'
import { IdentifiantAuRegistre } from './identifiant-au-registre'

describe('identifiant d’un lieu au registre', () => {
  it('se lit dans une adresse', () => {
    expect(IdentifiantAuRegistre.safe('6403')).toBe(6403)
  })

  it.each(['', 'abc', '0', '-1', '1.5', '2147483648'])(
    'refuse « %s »',
    (id) => {
      expect(IdentifiantAuRegistre.safe(id)).toBeNull()
    },
  )
})
