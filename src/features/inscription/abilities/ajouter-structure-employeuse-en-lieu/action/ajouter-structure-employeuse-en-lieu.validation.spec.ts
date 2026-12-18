import { describe, expect, it } from 'vitest'
import { StructureEmployeuseLieuValidation } from './ajouter-structure-employeuse-en-lieu.validation'

describe('StructureEmployeuseLieuValidation', () => {
  it('garde la réponse sur l’employeuse comme lieu d’activité', () => {
    expect(
      StructureEmployeuseLieuValidation.parse({ estLieuActivite: true }),
    ).toEqual({ estLieuActivite: true })
  })

  it('refuse une réponse qui n’est pas oui ou non', () => {
    expect(
      StructureEmployeuseLieuValidation.safeParse({ estLieuActivite: 'oui' })
        .success,
    ).toBe(false)
  })
})
