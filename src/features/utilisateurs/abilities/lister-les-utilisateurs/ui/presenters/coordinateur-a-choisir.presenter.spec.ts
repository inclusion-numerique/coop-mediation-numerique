import { describe, expect, it } from 'vitest'
import { CoordinateurId, NomAffiche } from '@/features/utilisateurs/domain'
import { optionDuCoordinateur } from './coordinateur-a-choisir.presenter'

describe('option d’un coordinateur à choisir', () => {
  it('propose le coordinateur sous son nom affiché', () => {
    expect(
      optionDuCoordinateur({
        id: CoordinateurId('0d1a1e7e-1f2b-4c3d-8e4f-5a6b7c8d9e0f'),
        nomAffiche: NomAffiche('Jeanne Martin'),
      }),
    ).toEqual({
      value: '0d1a1e7e-1f2b-4c3d-8e4f-5a6b7c8d9e0f',
      label: 'Jeanne Martin',
    })
  })
})
