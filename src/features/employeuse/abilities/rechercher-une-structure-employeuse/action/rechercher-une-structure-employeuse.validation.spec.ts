import { describe, expect, it } from 'vitest'
import { RechercherUneStructureEmployeuseValidation } from './rechercher-une-structure-employeuse.validation'

const estValide = (query: string) =>
  RechercherUneStructureEmployeuseValidation.safeParse({ query }).success

describe('validation de la recherche d’une structure employeuse', () => {
  it('accepte une recherche de cent caractères', () => {
    expect(estValide('a'.repeat(100))).toBe(true)
  })

  it('refuse une recherche de plus de cent caractères', () => {
    expect(estValide('a'.repeat(101))).toBe(false)
  })
})
