import { describe, expect, it } from 'vitest'
import { RenseignerLieuxActiviteValidation } from './renseigner-lieux-activite.validation'

const lieu = {
  nom: 'Médiathèque',
  adresse: '4 rue de la Rue',
  commune: 'Lyon',
  codePostal: '69001',
}

const MESSAGE_TECHNIQUE_DE_ZOD = /^(Too small|Too big|Invalid)/

const avec = (champs: object) => ({ lieux: [{ ...lieu, ...champs }] })

describe('RenseignerLieuxActiviteValidation', () => {
  it('garde un lieu nouveau sans ses champs facultatifs', () => {
    expect(RenseignerLieuxActiviteValidation.parse({ lieux: [lieu] })).toEqual({
      lieux: [lieu],
    })
  })

  it('garde un lieu complet', () => {
    const complet = {
      ...lieu,
      id: '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d',
      structureCartographieNationaleId: 'carto-1',
      siret: '13002603200016',
      codeInsee: '69381',
      banId: '69381_1234_00004',
      latitude: 45.767,
      longitude: 4.834,
    }
    expect(
      RenseignerLieuxActiviteValidation.parse({ lieux: [complet] }),
    ).toEqual({ lieux: [complet] })
  })

  it.each([
    ['sans lieu', { lieux: [] }],
    ['sans liste de lieux', {}],
    ['au nom vide', avec({ nom: '' })],
    ['à l’adresse vide', avec({ adresse: '' })],
    ['à la commune vide', avec({ commune: '' })],
    ['au code postal vide', avec({ codePostal: '' })],
    ['au SIRET de 13 chiffres', avec({ siret: '1300260320001' })],
    ['au SIRET qui n’est pas en chiffres', avec({ siret: '1300260320001A' })],
    [
      'au SIRET de 14 chiffres suivis d’un autre',
      avec({ siret: '130026032000160' }),
    ],
    [
      'au SIRET de 14 chiffres précédés d’une lettre',
      avec({ siret: 'A13002603200016' }),
    ],
    ['à la latitude au-delà de 90', avec({ latitude: 90.1 })],
    ['à la latitude en deçà de -90', avec({ latitude: -90.1 })],
    ['à la longitude au-delà de 180', avec({ longitude: 180.1 })],
    ['à la longitude en deçà de -180', avec({ longitude: -180.1 })],
    ['à l’identifiant qui n’en est pas un', avec({ id: 'lieu' })],
    [
      'de plus de 500 lieux',
      { lieux: Array.from({ length: 501 }, () => lieu) },
    ],
  ])('refuse une saisie %s', (_, saisie) => {
    expect(RenseignerLieuxActiviteValidation.safeParse(saisie).success).toBe(
      false,
    )
  })

  it.each([
    ['sans lieu', { lieux: [] }],
    ['sans liste de lieux', {}],
    ['au nom vide', avec({ nom: '' })],
    ['à l’adresse vide', avec({ adresse: '' })],
    ['au SIRET de 13 chiffres', avec({ siret: '1300260320001' })],
  ])(
    'explique le refus d’une saisie %s dans les mots de la Coop',
    (_, saisie) => {
      expect(
        RenseignerLieuxActiviteValidation.safeParse(saisie).error?.issues[0]
          ?.message,
      ).not.toMatch(MESSAGE_TECHNIQUE_DE_ZOD)
    },
  )
})
