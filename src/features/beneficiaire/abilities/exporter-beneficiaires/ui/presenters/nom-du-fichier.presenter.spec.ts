import { describe, expect, it } from 'vitest'
import { nomDuFichierDesBeneficiaires } from './nom-du-fichier.presenter'

describe('nomDuFichierDesBeneficiaires', () => {
  it('date le nom du fichier du jour de l’export', () => {
    expect(nomDuFichierDesBeneficiaires(new Date('2026-03-14T12:00:00Z'))).toBe(
      'coop-numerique_export-beneficiaires_2026-03-14.xlsx',
    )
  })
})
