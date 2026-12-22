import { describe, expect, it } from 'vitest'
import { dureeEnSecondes } from './duree'

describe('durée mesurée', () => {
  it.each<[string, number, number, number]>([
    ['compte les secondes écoulées', 1000, 96_000, 95],
    ['arrondit à la seconde la plus proche', 0, 1499, 1],
    ['arrondit la demi-seconde à la seconde supérieure', 0, 1500, 2],
    ['vaut zéro sans temps écoulé', 5000, 5000, 0],
    ['vaut zéro quand l’horloge recule', 5000, 1000, 0],
  ])('%s', (_, debut, fin, attendue) => {
    expect(dureeEnSecondes({ debut, fin })).toBe(attendue)
  })
})
