import { describe, expect, it } from 'vitest'
import { nomDuFichierDesUtilisateurs } from './nom-du-fichier.presenter'

describe('nomDuFichierDesUtilisateurs', () => {
  it('date le nom du fichier du jour de l’export', () => {
    expect(nomDuFichierDesUtilisateurs(new Date('2026-03-14T12:00:00Z'))).toBe(
      'coop-numerique_utilisateurs_2026-03-14.xlsx',
    )
  })
})
