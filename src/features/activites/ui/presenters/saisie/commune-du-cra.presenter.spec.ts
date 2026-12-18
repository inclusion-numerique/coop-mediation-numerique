import { describe, expect, it } from 'vitest'
import { communeDuCra } from './commune-du-cra.presenter'

describe('commune de la saisie', () => {
  it('s’identifie par son code INSEE et s’affiche avec son code postal', () => {
    expect(
      communeDuCra({
        commune: 'Lyon',
        codePostal: '69001',
        codeInsee: '69123',
      }),
    ).toEqual({
      id: '69123',
      label: 'Lyon · 69001',
      commune: 'Lyon',
      codePostal: '69001',
      codeInsee: '69123',
    })
  })
})
