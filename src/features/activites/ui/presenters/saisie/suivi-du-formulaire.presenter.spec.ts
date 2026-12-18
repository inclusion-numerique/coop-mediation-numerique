import { describe, expect, it } from 'vitest'
import {
  BeneficiaireId,
  Commune,
  Effectif,
  NomDeFamille,
  Prenom,
} from '../../../domain'
import { suiviDuFormulaire } from './suivi-du-formulaire.presenter'

const id = BeneficiaireId('e0000000-0000-4000-8000-000000000001')

describe('bénéficiaire suivi dans le formulaire', () => {
  it('reprend son nom et sa commune de résidence', () => {
    expect(
      suiviDuFormulaire({
        id,
        prenom: Prenom('Marie'),
        nom: NomDeFamille('Curie'),
        residence: Commune({
          nom: 'Lyon',
          codePostal: '69001',
          codeInsee: '69123',
        }),
        nombreDActivites: Effectif(2),
      }),
    ).toEqual({
      id,
      prenom: 'Marie',
      nom: 'Curie',
      communeResidence: {
        id: '69123',
        label: 'Lyon · 69001',
        commune: 'Lyon',
        codePostal: '69001',
        codeInsee: '69123',
      },
    })
  })

  it('remplace un nom inconnu par un texte vide', () => {
    expect(
      suiviDuFormulaire({
        id,
        prenom: null,
        nom: null,
        residence: null,
        nombreDActivites: Effectif(0),
      }),
    ).toEqual({ id, prenom: '', nom: '', communeResidence: null })
  })
})
