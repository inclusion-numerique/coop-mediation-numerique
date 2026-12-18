import { describe, expect, it } from 'vitest'
import { SupprimerBeneficiairesValidation } from './supprimer-beneficiaires.validation'

const identifiant = '00000000-0000-0000-0000-000000000001'

const estValide = (ids: readonly string[]) =>
  SupprimerBeneficiairesValidation.safeParse({ ids }).success

const identifiants = (nombre: number) =>
  Array.from({ length: nombre }, () => identifiant)

describe('validation de la suppression de bénéficiaires', () => {
  it('demande au moins un bénéficiaire', () => {
    expect(estValide([])).toBe(false)
  })

  it('accepte dix mille bénéficiaires', () => {
    expect(estValide(identifiants(10_000))).toBe(true)
  })

  it('refuse plus de dix mille bénéficiaires', () => {
    expect(estValide(identifiants(10_001))).toBe(false)
  })
})
