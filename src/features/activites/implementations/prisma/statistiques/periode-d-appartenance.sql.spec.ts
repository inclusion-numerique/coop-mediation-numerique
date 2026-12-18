import { describe, expect, it } from 'vitest'
import { CoordinateurId } from '../../../domain'
import { dansLaPeriodeDAppartenance } from './periode-d-appartenance.sql'

describe('période d’appartenance à l’équipe', () => {
  it('ne restreint rien hors équipe', () => {
    expect(dansLaPeriodeDAppartenance(null).sql).toBe('TRUE')
  })

  it('compare au coordinateur passé en paramètre', () => {
    const coordinateur = CoordinateurId('a0000000-0000-4000-8000-000000000001')
    expect(dansLaPeriodeDAppartenance(coordinateur).values).toEqual([
      coordinateur,
      coordinateur,
    ])
  })
})
