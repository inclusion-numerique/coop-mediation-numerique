import { describe, expect, it } from 'vitest'
import { Adresse } from './adresse'

describe('Adresse', () => {
  it('retire les espaces superflus', () => {
    expect(Adresse('  3 rue des Lilas ')).toBe('3 rue des Lilas')
  })

  it('refuse une adresse vide', () => {
    expect(Adresse.safe('   ')).toBeNull()
  })
})
