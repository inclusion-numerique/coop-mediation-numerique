import { describe, expect, it } from 'vitest'
import { filtresAppliques } from './filtres-appliques'

describe('filtres appliqués', () => {
  it('nomme les filtres qui reçoivent une valeur, jamais leur valeur', () => {
    expect(
      filtresAppliques({
        du: '2026-01-01',
        types: ['Individuel'],
        actif: false,
        lieux: [],
        recherche: '',
        communes: null,
        mediateurs: undefined,
      }),
    ).toStrictEqual(['du', 'types', 'actif'])
  })
})
