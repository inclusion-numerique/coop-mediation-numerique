import { describe, expect, it } from 'vitest'
import { FusionnerBeneficiairesValidation } from './fusionner-beneficiaires.validation'

const fusion = {
  sourceId: '00000000-0000-0000-0000-000000000001',
  destinationId: '00000000-0000-0000-0000-000000000002',
}

const estValide = (fusions: readonly unknown[]) =>
  FusionnerBeneficiairesValidation.safeParse({ fusions }).success

const fusions = (nombre: number) => Array.from({ length: nombre }, () => fusion)

describe('validation de la fusion de bénéficiaires', () => {
  it('accepte une fusion entre deux bénéficiaires', () => {
    expect(estValide([fusion])).toBe(true)
  })

  it('demande au moins une fusion', () => {
    expect(estValide([])).toBe(false)
  })

  it('accepte dix mille fusions', () => {
    expect(estValide(fusions(10_000))).toBe(true)
  })

  it('refuse plus de dix mille fusions', () => {
    expect(estValide(fusions(10_001))).toBe(false)
  })

  it('refuse un identifiant qui n’est pas un UUID', () => {
    expect(estValide([{ ...fusion, sourceId: '1' }])).toBe(false)
  })
})
