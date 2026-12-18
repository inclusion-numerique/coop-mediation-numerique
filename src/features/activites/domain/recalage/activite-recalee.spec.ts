import { describe, expect, it } from 'vitest'
import { ActiviteId } from '../identifiants/activite-id'
import { EmployeuseId } from '../identifiants/employeuse-id'
import { type ActiviteRecalee, aChange } from './activite-recalee'

const id = ActiviteId('a0000000-0000-4000-8000-000000000001')

const situation = { employeuse: EmployeuseId(5), conseillerNumerique: false }

const recalee = (apres: typeof situation): ActiviteRecalee => ({
  _tag: 'ImportV1',
  id,
  avant: situation,
  apres,
})

describe('activité recalée', () => {
  it('ne change pas quand sa situation reste la même', () => {
    expect(aChange(recalee(situation))).toBe(false)
  })

  it('change quand son employeuse change', () => {
    expect(
      aChange(recalee({ ...situation, employeuse: EmployeuseId(6) })),
    ).toBe(true)
  })

  it('change quand son statut de conseiller numérique change', () => {
    expect(aChange(recalee({ ...situation, conseillerNumerique: true }))).toBe(
      true,
    )
  })
})
