import { describe, expect, it } from 'vitest'
import { doitRenseignerSonEmployeuse } from './employeuse-exigee'
import { ProfilInscription } from './profil-inscription'

describe('doit renseigner son employeuse', () => {
  it.each([
    {
      cas: 'un médiateur sans employeuse',
      profil: ProfilInscription('Mediateur'),
      aUneEmployeuse: false,
      attendu: true,
    },
    {
      cas: 'un conseiller numérique sans employeuse',
      profil: ProfilInscription('ConseillerNumerique'),
      aUneEmployeuse: false,
      attendu: true,
    },
    {
      cas: 'un médiateur dont l’employeuse est connue',
      profil: ProfilInscription('Mediateur'),
      aUneEmployeuse: true,
      attendu: false,
    },
    {
      cas: 'un coordinateur sans employeuse',
      profil: ProfilInscription('Coordinateur'),
      aUneEmployeuse: false,
      attendu: false,
    },
    {
      cas: 'un inscrit sans profil',
      profil: null,
      aUneEmployeuse: false,
      attendu: false,
    },
  ])('$cas : $attendu', ({ profil, aUneEmployeuse, attendu }) => {
    expect(doitRenseignerSonEmployeuse({ profil, aUneEmployeuse })).toBe(
      attendu,
    )
  })
})
