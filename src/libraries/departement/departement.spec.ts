import { describe, expect, it } from 'vitest'
import { CodeDepartement } from '@/libraries/insee'
import {
  DEPARTEMENT_PAR_DEFAUT,
  departementConnu,
  departementDuCode,
  departementsDesCodesInsee,
  NomDepartement,
} from './departement'

describe('département', () => {
  it('trouve un département du référentiel', () => {
    expect(departementDuCode('15')).toEqual({
      success: true,
      data: { code: '15', nom: 'Cantal' },
    })
  })

  it.each(['20', 'ZZ'])('ne trouve pas le département %s', (code) => {
    expect(departementDuCode(code)).toEqual({
      success: false,
      error: { _tag: 'DepartementInconnu', code },
    })
  })

  it.each(['20', 'ZZ'])('ne connaît pas le département %s', (code) => {
    expect(departementConnu(code)).toBeNull()
  })

  it('déduit les départements des codes INSEE, sans doublon', () => {
    expect(departementsDesCodesInsee(['69123', '69381', '2A004'])).toEqual([
      { code: '69', nom: 'Rhône' },
      { code: '2A', nom: 'Corse-du-Sud' },
    ])
  })

  it('garde les trois chiffres des départements et collectivités d’outre-mer', () => {
    expect(departementsDesCodesInsee(['97411', '98818'])).toEqual([
      { code: '974', nom: 'La Réunion' },
      { code: '988', nom: 'Nouvelle-Calédonie' },
    ])
  })

  it('écarte les codes INSEE invalides', () => {
    expect(departementsDesCodesInsee(['abc', '69123'])).toEqual([
      { code: '69', nom: 'Rhône' },
    ])
  })

  it('a Paris pour département par défaut', () => {
    expect(DEPARTEMENT_PAR_DEFAUT).toBe(CodeDepartement('75'))
  })

  it('écarte un code INSEE dont le département est hors du référentiel', () => {
    expect(departementsDesCodesInsee(['20123'])).toEqual([])
  })

  it('retire les blancs autour du nom d’un département', () => {
    expect(NomDepartement('  Ain ')).toBe('Ain')
  })

  it('refuse un nom de département blanc', () => {
    expect(() => NomDepartement('  ')).toThrow()
  })
})
