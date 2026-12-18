import { describe, expect, it } from 'vitest'
import {
  type ActiviteARecaler,
  ActiviteId,
  Commune,
  DateDActivite,
  EmployeuseId,
} from '../../../domain'
import { type ContratDuJour, recalageDuMediateur } from './recalage'

const id = ActiviteId('a0000000-0000-4000-8000-000000000001')
const date = DateDActivite('2026-11-05')
const lyon = Commune({ nom: 'Lyon', codePostal: '69001', codeInsee: '69123' })
const ancienne = EmployeuseId(1)
const nouvelle = EmployeuseId(2)

const sansContrat: ContratDuJour = { _tag: 'SansContrat' }

const sousContrat = (employeuse: EmployeuseId): ContratDuJour => ({
  _tag: 'SousContrat',
  employeuse: { id: employeuse, commune: lyon },
})

const saisie = (
  aDistance: boolean,
  conseillerNumerique: boolean,
): ActiviteARecaler => ({
  _tag: 'Saisie',
  id,
  date,
  aDistance,
  situation: { employeuse: ancienne, conseillerNumerique },
})

const importV1 = (conseillerNumerique: boolean): ActiviteARecaler => ({
  _tag: 'ImportV1',
  id,
  situation: { employeuse: ancienne, conseillerNumerique },
})

describe('recalage des activités d’un médiateur', () => {
  it('compte pour le dispositif une activité importée de la V1', () => {
    expect(recalageDuMediateur([importV1(false)], () => sansContrat)).toEqual([
      {
        _tag: 'ImportV1',
        id,
        avant: { employeuse: ancienne, conseillerNumerique: false },
        apres: { employeuse: ancienne, conseillerNumerique: true },
      },
    ])
  })

  it('ne recale pas une activité importée déjà comptée pour le dispositif', () => {
    expect(recalageDuMediateur([importV1(true)], () => sansContrat)).toEqual([])
  })

  it('retire du dispositif une activité hors contrat sans changer son employeuse', () => {
    expect(
      recalageDuMediateur([saisie(true, true)], () => sansContrat),
    ).toEqual([
      {
        _tag: 'Saisie',
        id,
        date,
        avant: { employeuse: ancienne, conseillerNumerique: true },
        apres: { employeuse: ancienne, conseillerNumerique: false },
        communeADistance: { _tag: 'Inchangee' },
      },
    ])
  })

  it('rattache une activité à distance à la commune de sa nouvelle employeuse', () => {
    expect(
      recalageDuMediateur([saisie(true, true)], () => sousContrat(nouvelle)),
    ).toEqual([
      {
        _tag: 'Saisie',
        id,
        date,
        avant: { employeuse: ancienne, conseillerNumerique: true },
        apres: { employeuse: nouvelle, conseillerNumerique: true },
        communeADistance: { _tag: 'Rattachee', commune: lyon },
      },
    ])
  })

  it('garde la commune d’une activité sur place qui change d’employeuse', () => {
    expect(
      recalageDuMediateur([saisie(false, true)], () => sousContrat(nouvelle)),
    ).toEqual([
      {
        _tag: 'Saisie',
        id,
        date,
        avant: { employeuse: ancienne, conseillerNumerique: true },
        apres: { employeuse: nouvelle, conseillerNumerique: true },
        communeADistance: { _tag: 'Inchangee' },
      },
    ])
  })

  it('garde la commune d’une activité à distance qui reste chez son employeuse', () => {
    expect(
      recalageDuMediateur([saisie(true, false)], () => sousContrat(ancienne)),
    ).toEqual([
      {
        _tag: 'Saisie',
        id,
        date,
        avant: { employeuse: ancienne, conseillerNumerique: false },
        apres: { employeuse: ancienne, conseillerNumerique: true },
        communeADistance: { _tag: 'Inchangee' },
      },
    ])
  })
})
