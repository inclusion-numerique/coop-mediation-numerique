import { describe, expect, it } from 'vitest'
import { nomDuFichierDeLEquipe } from './nom-du-fichier.presenter'

describe('nomDuFichierDeLEquipe', () => {
  it('date le nom du fichier du jour de l’export', () => {
    expect(nomDuFichierDeLEquipe(new Date('2026-03-14T12:00:00Z'))).toBe(
      'coop-numerique_export-equipe_2026-03-14.xlsx',
    )
  })
})
