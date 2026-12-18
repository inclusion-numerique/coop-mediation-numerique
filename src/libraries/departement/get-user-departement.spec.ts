import { describe, expect, it } from 'vitest'
import { getUserDepartement } from './get-user-departement'

const emploiA = (codeInsee: string | null) => ({ structure: { codeInsee } })

describe('département d’un utilisateur', () => {
  it('rend le département de son premier emploi', () => {
    expect(
      getUserDepartement({ emplois: [emploiA('69123'), emploiA('15014')] }),
    ).toEqual({ code: '69', nom: 'Rhône' })
  })

  it('n’a pas de département sans emploi', () => {
    expect(getUserDepartement({})).toBeNull()
  })

  it('n’a pas de département quand la structure n’a pas de code INSEE', () => {
    expect(getUserDepartement({ emplois: [emploiA(null)] })).toBeNull()
  })

  it('n’a pas de département hors du référentiel', () => {
    expect(getUserDepartement({ emplois: [emploiA('20123')] })).toBeNull()
  })
})
