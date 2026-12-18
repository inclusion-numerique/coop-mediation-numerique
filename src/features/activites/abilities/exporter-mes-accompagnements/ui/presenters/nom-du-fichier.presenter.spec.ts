import { describe, expect, it } from 'vitest'
import { nomDuFichierDesAccompagnements } from './nom-du-fichier.presenter'

describe('nomDuFichierDesAccompagnements', () => {
  it('date le nom du fichier du jour de l’export', () => {
    expect(
      nomDuFichierDesAccompagnements(new Date('2026-03-14T12:00:00Z')),
    ).toBe('coop-numerique_accompagnements_2026-03-14.xlsx')
  })
})
