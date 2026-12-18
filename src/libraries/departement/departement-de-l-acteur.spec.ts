import { describe, expect, it } from 'vitest'
import { CodeInsee } from '@/libraries/insee'
import { departementDeLActeur } from './departement-de-l-acteur'

describe('département de l’acteur', () => {
  it('préfère le département de l’employeuse', () => {
    expect(
      departementDeLActeur({
        employeuse: CodeInsee('15014'),
        lieux: [CodeInsee('69123')],
      }),
    ).toBe('15')
  })

  it('se replie sur le premier lieu d’activité', () => {
    expect(
      departementDeLActeur({
        employeuse: null,
        lieux: [CodeInsee('97411'), CodeInsee('69123')],
      }),
    ).toBe('974')
  })

  it('n’a pas de département sans employeuse ni lieu', () => {
    expect(departementDeLActeur({ employeuse: null, lieux: [] })).toBeNull()
  })
})
