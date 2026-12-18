import { Typologie } from '@gouvfr-anct/lieux-de-mediation-numerique'
import { describe, expect, it } from 'vitest'
import {
  type InformationsGeneralesFormData,
  InformationsGeneralesFormValidation,
} from './informations-generales.form-data'

const adresseBan = {
  id: '17299_0123_00012',
  label: '12 quai du Port, 17300 Rochefort',
  nom: '12 quai du Port',
  commune: 'Rochefort',
  codePostal: '17300',
  codeInsee: '17299',
  contexte: '17, Charente-Maritime',
  latitude: 45.94,
  longitude: -0.96,
}

const etablissement = {
  nom: 'MAISON FRANCE SERVICES',
  adresse: '12 quai du Port',
  codePostal: '17300',
  commune: 'Rochefort',
  codeInsee: '17299',
  siret: '13002603200016',
  source: 'api' as const,
}

const sansSiret: InformationsGeneralesFormData = {
  id: '0927f824-b84d-4840-ae2e-e4a96a7a519b',
  nom: 'Tiers-lieu du Port',
  adresseBan,
  lieuItinerant: null,
  complementAdresse: null,
  siretSearch: null,
  nomUsage: null,
  noSiret: true,
  typologies: [Typologie.TIERS_LIEUX],
  confirmationDuPartage: null,
}

const avecSiret: InformationsGeneralesFormData = {
  ...sansSiret,
  noSiret: false,
  siretSearch: etablissement,
}

const erreurs = (saisie: InformationsGeneralesFormData) =>
  InformationsGeneralesFormValidation.safeParse(saisie).error?.issues

describe('la validation des informations générales à l’écran', () => {
  it('accepte un lieu sans SIRET nommé, situé et typé', () => {
    expect(
      InformationsGeneralesFormValidation.safeParse(sansSiret).success,
    ).toBe(true)
  })

  it('accepte un établissement choisi dont l’adresse est connue', () => {
    expect(
      InformationsGeneralesFormValidation.safeParse(avecSiret).success,
    ).toBe(true)
  })

  it('demande de choisir un établissement quand le lieu a un SIRET', () => {
    expect(erreurs({ ...avecSiret, siretSearch: null })).toMatchObject([
      {
        code: 'custom',
        path: ['siretSearch'],
        message: 'Veuillez rechercher et sélectionner une structure',
      },
    ])
  })

  it('demande de choisir à nouveau un établissement dont l’adresse manque', () => {
    expect(erreurs({ ...avecSiret, adresseBan: null })).toMatchObject([
      {
        code: 'custom',
        path: ['siretSearch'],
        message:
          'L’adresse de la structure n’a pas pu être déterminée, veuillez sélectionner à nouveau la structure',
      },
    ])
  })

  it('demande un nom au lieu sans SIRET', () => {
    expect(erreurs({ ...sansSiret, nom: '   ' })).toMatchObject([
      {
        code: 'custom',
        path: ['nom'],
        message: "Veuillez renseigner le nom du lieu d'activité",
      },
    ])
  })

  it('demande une adresse au lieu sans SIRET', () => {
    expect(erreurs({ ...sansSiret, adresseBan: null })).toMatchObject([
      {
        code: 'custom',
        path: ['adresseBan'],
        message: 'Veuillez renseigner une adresse',
      },
    ])
  })

  it('demande au moins une typologie', () => {
    expect(erreurs({ ...sansSiret, typologies: [] })).toMatchObject([
      {
        code: 'custom',
        path: ['typologies'],
        message: 'Sélectionnez au moins une typologie de structure',
      },
    ])
  })

  it('ne demande que l’adresse au lieu sans SIRET dont un établissement reste choisi', () => {
    expect(
      erreurs({ ...sansSiret, siretSearch: etablissement, adresseBan: null }),
    ).toMatchObject([
      {
        code: 'custom',
        path: ['adresseBan'],
        message: 'Veuillez renseigner une adresse',
      },
    ])
  })
})
