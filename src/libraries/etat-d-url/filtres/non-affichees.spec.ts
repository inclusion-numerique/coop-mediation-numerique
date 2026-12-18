import { describe, expect, it } from 'vitest'
import {
  optionsDe,
  suggestionsNonAffichees,
  trouveesNonAffichees,
} from './non-affichees'

const option = (value: string) => ({ value, label: value })

describe('options non affichées', () => {
  it('compte les suggestions au-delà de celles proposées', () => {
    expect(
      suggestionsNonAffichees({
        total: 16,
        suggestions: [option('a'), option('b')],
        choisies: [],
      }),
    ).toBe(14)
  })

  it('ne compte pas une option déjà choisie hors des suggestions', () => {
    expect(
      suggestionsNonAffichees({
        total: 16,
        suggestions: [option('a'), option('b')],
        choisies: [option('b'), option('c')],
      }),
    ).toBe(13)
  })

  it('compte les résultats de recherche au-delà de ceux rendus', () => {
    expect(
      trouveesNonAffichees({ options: [option('a'), option('b')], total: 5 }),
    ).toBe(3)
  })

  it('ne compte rien quand la recherche ne dit pas son total', () => {
    expect(trouveesNonAffichees([option('a'), option('b')])).toBe(0)
  })

  it('rend les options d’une liste', () => {
    expect(optionsDe([option('a')])).toStrictEqual([option('a')])
  })

  it('rend les options d’une recherche qui dit son total', () => {
    expect(optionsDe({ options: [option('a')], total: 3 })).toStrictEqual([
      option('a'),
    ])
  })

  it('ne compte jamais moins de zéro suggestion non affichée', () => {
    expect(
      suggestionsNonAffichees({
        total: 1,
        suggestions: [option('a'), option('b')],
        choisies: [],
      }),
    ).toBe(0)
  })
})
