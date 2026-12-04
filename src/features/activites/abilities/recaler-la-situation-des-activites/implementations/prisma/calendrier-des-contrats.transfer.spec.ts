import { describe, expect, it } from 'vitest'
import { Commune, DateDActivite, EmployeuseId } from '../../../../domain'
import { calendrierDesContratsDepuis } from './calendrier-des-contrats.transfer'

describe('le calendrier des contrats fourni', () => {
  it('consulte le jour de l’activité à minuit UTC', () => {
    expect(
      calendrierDesContratsDepuis((instant) =>
        instant.getTime() === Date.UTC(2026, 2, 5)
          ? { _tag: 'SousContrat', employeuse: { id: 42, adresse: null } }
          : { _tag: 'SansContrat' },
      )(DateDActivite('2026-03-05')),
    ).toEqual({
      _tag: 'SousContrat',
      employeuse: { id: EmployeuseId(42), commune: null },
    })
  })

  it('traduit un jour sans contrat', () => {
    expect(
      calendrierDesContratsDepuis(() => ({ _tag: 'SansContrat' }))(
        DateDActivite('2026-03-05'),
      ),
    ).toEqual({ _tag: 'SansContrat' })
  })

  it('traduit l’employeuse du contrat et sa commune', () => {
    expect(
      calendrierDesContratsDepuis(() => ({
        _tag: 'SousContrat',
        employeuse: {
          id: 42,
          adresse: { commune: 'Lyon', codePostal: '69007', codeInsee: '69387' },
        },
      }))(DateDActivite('2026-03-05')),
    ).toEqual({
      _tag: 'SousContrat',
      employeuse: {
        id: EmployeuseId(42),
        commune: Commune({
          nom: 'Lyon',
          codePostal: '69007',
          codeInsee: '69387',
        }),
      },
    })
  })

  it('garde une employeuse sans adresse, sans commune', () => {
    expect(
      calendrierDesContratsDepuis(() => ({
        _tag: 'SousContrat',
        employeuse: { id: 42, adresse: null },
      }))(DateDActivite('2026-03-05')),
    ).toEqual({
      _tag: 'SousContrat',
      employeuse: { id: EmployeuseId(42), commune: null },
    })
  })
})
