import { describe, expect, it } from 'vitest'
import { craIndividuelDefaultValues } from './valeurs-par-defaut-du-cra-individuel.form-data'

const lyon = {
  id: '69123',
  label: 'Lyon · 69001',
  commune: 'Lyon',
  codePostal: '69001',
  codeInsee: '69123',
}

const paris = {
  id: '75056',
  label: 'Paris · 75001',
  commune: 'Paris',
  codePostal: '75001',
  codeInsee: '75056',
}

describe('valeurs par défaut d’un accompagnement individuel', () => {
  it('part de la commune de résidence du bénéficiaire', () => {
    expect(
      craIndividuelDefaultValues({
        beneficiaire: { prenom: 'Marie', communeResidence: lyon },
      }),
    ).toEqual({
      beneficiaire: { prenom: 'Marie', communeResidence: lyon },
      lieuCommuneData: lyon,
    })
  })

  it('garde la commune du lieu déjà choisie', () => {
    expect(
      craIndividuelDefaultValues({
        lieuCommuneData: paris,
        beneficiaire: { communeResidence: lyon },
      }).lieuCommuneData,
    ).toEqual(paris)
  })

  it.each([
    ['sans nom', { codePostal: '69001', codeInsee: '69123' }],
    ['sans code postal', { commune: 'Lyon', codeInsee: '69123' }],
    ['sans code INSEE', { commune: 'Lyon', codePostal: '69001' }],
  ])('ne part d’aucune commune de résidence %s', (_, communeResidence) => {
    expect(
      craIndividuelDefaultValues({ beneficiaire: { communeResidence } })
        .lieuCommuneData,
    ).toBeNull()
  })

  it('ne part d’aucune commune sans bénéficiaire', () => {
    expect(craIndividuelDefaultValues({})).toEqual({
      beneficiaire: {},
      lieuCommuneData: null,
    })
  })
})
