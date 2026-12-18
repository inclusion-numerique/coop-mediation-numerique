import { describe, expect, it } from 'vitest'
import { nomDuFichierDesCoordinations } from './nom-du-fichier.presenter'

describe('nomDuFichierDesCoordinations', () => {
  it('date le nom du fichier du jour de l’export', () => {
    expect(nomDuFichierDesCoordinations(new Date('2026-03-14T12:00:00Z'))).toBe(
      'coop-numerique_coordinations_2026-03-14.xlsx',
    )
  })
})
