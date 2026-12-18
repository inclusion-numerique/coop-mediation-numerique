import { describe, expect, it } from 'vitest'
import { beneficiaireDuCra } from './beneficiaire-du-cra.presenter'

const marie = {
  id: 'e0000000-0000-4000-8000-000000000001',
  prenom: 'Marie',
  nom: 'Curie',
}

describe('bénéficiaire de la saisie', () => {
  it('reprend la commune de résidence', () => {
    expect(
      beneficiaireDuCra({
        ...marie,
        communeResidence: {
          commune: 'Lyon',
          codePostal: '69001',
          codeInsee: '69123',
        },
      }).communeResidence?.label,
    ).toBe('Lyon · 69001')
  })

  it('n’a pas de commune de résidence inconnue', () => {
    expect(beneficiaireDuCra({ ...marie, communeResidence: null })).toEqual({
      ...marie,
      communeResidence: null,
    })
  })
})
