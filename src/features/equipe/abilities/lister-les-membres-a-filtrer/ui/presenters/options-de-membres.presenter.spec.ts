import { describe, expect, it } from 'vitest'
import { Courriel, MediateurId, NomAffiche } from '../../../../domain'
import { optionDeMembre } from './options-de-membres.presenter'

describe('option d’un membre à filtrer', () => {
  it('propose le membre par son nom et le retient par son identifiant', () => {
    expect(
      optionDeMembre({
        mediateurId: MediateurId('550e8400-e29b-41d4-a716-446655440062'),
        nom: NomAffiche('Camille Martin'),
        email: Courriel('camille@example.com'),
        situation: 'Membre',
      }),
    ).toEqual({
      value: '550e8400-e29b-41d4-a716-446655440062',
      label: 'Camille Martin',
    })
  })
})
