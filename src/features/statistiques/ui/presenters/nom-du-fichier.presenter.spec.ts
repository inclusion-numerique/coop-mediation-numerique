import { describe, expect, it } from 'vitest'
import { nomDuFichierDesStatistiques } from './nom-du-fichier.presenter'

describe('nomDuFichierDesStatistiques', () => {
  it('date le nom du fichier du jour de l’export', () => {
    expect(nomDuFichierDesStatistiques(new Date('2026-03-14T12:00:00Z'))).toBe(
      'coop-numerique_statistiques_2026-03-14.xlsx',
    )
  })
})
