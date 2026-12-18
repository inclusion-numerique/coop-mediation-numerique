import { describe, expect, it } from 'vitest'
import { CommuneDuCraValidation } from './commune-du-cra.validation'

const lyon = {
  id: '69123',
  label: 'Lyon 69001',
  commune: 'Lyon',
  codePostal: '69001',
  codeInsee: '69123',
}

describe('validation de la commune de la saisie', () => {
  it('accepte une commune complète', () => {
    expect(CommuneDuCraValidation.safeParse(lyon).success).toBe(true)
  })

  it('refuse une commune sans code INSEE', () => {
    const { codeInsee: _, ...sansCodeInsee } = lyon
    expect(CommuneDuCraValidation.safeParse(sansCodeInsee).success).toBe(false)
  })

  it('demande une commune absente', () => {
    expect(
      CommuneDuCraValidation.safeParse(undefined).error?.issues[0]?.message,
    ).toBe('Veuillez renseigner une commune')
  })
})
