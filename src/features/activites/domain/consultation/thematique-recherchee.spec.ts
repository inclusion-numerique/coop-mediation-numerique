import { describe, expect, it } from 'vitest'
import {
  estAdministrative,
  ThematiqueRecherchee,
} from './thematique-recherchee'

describe('thématique recherchée', () => {
  it.each([
    ThematiqueRecherchee('Logement'),
    ThematiqueRecherchee('Associations'),
  ])('range « %s » parmi les démarches administratives', (thematique) => {
    expect(estAdministrative(thematique)).toBe(true)
  })

  it.each([
    ThematiqueRecherchee('Email'),
    ThematiqueRecherchee('AideAuxDemarchesAdministratives'),
  ])(
    'ne range pas « %s » parmi les démarches administratives',
    (thematique) => {
      expect(estAdministrative(thematique)).toBe(false)
    },
  )
})
