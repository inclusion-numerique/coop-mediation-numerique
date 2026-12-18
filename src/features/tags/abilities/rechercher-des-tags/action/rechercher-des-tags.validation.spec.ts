import { describe, expect, it } from 'vitest'
import {
  RechercherDesTagsDuPartageValidation,
  RechercherDesTagsValidation,
} from './rechercher-des-tags.validation'

describe('RechercherDesTagsValidation', () => {
  it('n’exclut aucun tag quand la recherche n’en exclut pas', () => {
    expect(RechercherDesTagsValidation.parse({ recherche: 'paren' })).toEqual({
      recherche: 'paren',
      exclus: [],
    })
  })

  it('garde les tags exclus', () => {
    expect(
      RechercherDesTagsValidation.parse({
        recherche: 'paren',
        exclus: ['00000000-0000-4000-8000-000000000001'],
      }).exclus,
    ).toEqual(['00000000-0000-4000-8000-000000000001'])
  })

  it('refuse plus de mille tags exclus', () => {
    expect(
      RechercherDesTagsValidation.safeParse({
        recherche: 'paren',
        exclus: Array.from(
          { length: 1_001 },
          () => '00000000-0000-4000-8000-000000000001',
        ),
      }).success,
    ).toBe(false)
  })
})

describe('RechercherDesTagsDuPartageValidation', () => {
  it('garde le partage dans lequel chercher', () => {
    expect(
      RechercherDesTagsDuPartageValidation.parse({
        recherche: 'paren',
        partage: 'lien-de-partage',
      }).partage,
    ).toBe('lien-de-partage')
  })
})
