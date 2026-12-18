import {
  Adresse,
  Contact,
  DispositifProgrammesNationaux,
  FormationsLabels,
  FraisACharge,
  Itinerance,
  Itinerances,
  Localisation,
  ModalitesAcces,
  ModalitesAccompagnement,
  Nom,
  Pivot,
  PrisesEnChargeSpecifiques,
  PublicsSpecifiquementAdresses,
  Services,
  Typologies,
} from '@gouvfr-anct/lieux-de-mediation-numerique'
import { describe, expect, it } from 'vitest'
import { VisibiliteCartographie } from '../../../../domain/cartographie-nationale/visibilite-cartographie'
import type { Fiche } from '../../../../domain/fiche'
import { LieuId } from '../../../../domain/identifiants/lieu-id'
import type { Lieu } from '../../../../domain/lieu'
import { ModificationInconnue } from '../../../../domain/registre/tracabilite'
import { informationsGenerales } from './informations-generales.presenter'

const fiche: Fiche = {
  nom: Nom('Espace numérique'),
  pivot: null,
  adresse: null,
  localisation: null,
  typologies: Typologies([]),
  contact: Contact({}),
  horaires: null,
  presentation: null,
  services: Services([]),
  publicsSpecifiquementAdresses: PublicsSpecifiquementAdresses([]),
  priseEnChargeSpecifique: PrisesEnChargeSpecifiques([]),
  modalitesAcces: ModalitesAcces([]),
  fraisACharge: FraisACharge([]),
  itinerance: Itinerances([]),
  dispositifProgrammesNationaux: DispositifProgrammesNationaux([]),
  formationsLabels: FormationsLabels([]),
  autresFormationsLabels: [],
  modalitesAccompagnement: ModalitesAccompagnement([]),
  ficheAccesLibre: null,
  priseRdv: null,
}

const lieu = (surcharge: Partial<Fiche>): Lieu => ({
  id: LieuId('550e8400-e29b-41d4-a716-446655440000'),
  fiche: { ...fiche, ...surcharge },
  visibilite: VisibiliteCartographie('NonPublie'),
  idsCartographieNationale: null,
  banId: null,
  identiteSirene: { nomUsage: null, synchronisation: null },
  tracabilite: {
    creation: { date: new Date('2026-01-01T00:00:00Z'), par: null },
    derniereModification: ModificationInconnue(
      new Date('2026-08-01T00:00:00Z'),
    ),
    suppression: { _tag: 'Actif' },
  },
})

const reims = Adresse({
  voie: '12 rue de la Paix',
  commune: 'Reims',
  code_postal: '51100',
  code_insee: '51454',
})

describe('les informations générales du lieu à l’écran', () => {
  it('n’ont ni adresse ni position pour un lieu qui n’en a pas', () => {
    expect(informationsGenerales(lieu({}))).toMatchObject({
      adresse: null,
      commune: null,
      codePostal: null,
      codeInsee: null,
      latitude: null,
      longitude: null,
      siretSearch: null,
      lieuItinerant: null,
    })
  })

  it('préparent l’adresse BAN depuis l’adresse et la position du lieu', () => {
    expect(
      informationsGenerales(
        lieu({
          adresse: reims,
          localisation: Localisation({ latitude: 49.25, longitude: 4.03 }),
        }),
      ).adresseBan,
    ).toMatchObject({
      nom: '12 rue de la Paix',
      commune: 'Reims',
      codePostal: '51100',
      codeInsee: '51454',
      latitude: 49.25,
      longitude: 4.03,
    })
  })

  it('préparent la recherche de l’établissement depuis le SIRET du lieu', () => {
    expect(
      informationsGenerales(
        lieu({ pivot: Pivot('13002603200016'), adresse: reims }),
      ).siretSearch,
    ).toEqual({
      siret: '13002603200016',
      nom: 'Espace numérique',
      adresse: '12 rue de la Paix',
      commune: 'Reims',
      codePostal: '51100',
      codeInsee: '51454',
    })
  })

  it('préparent une recherche sans adresse pour un établissement qui n’en a pas', () => {
    expect(
      informationsGenerales(lieu({ pivot: Pivot('13002603200016') }))
        .siretSearch,
    ).toMatchObject({ adresse: '', commune: '', codePostal: '', codeInsee: '' })
  })

  it.each<[string, Itinerance, boolean]>([
    ['itinérant', Itinerance.Itinerant, true],
    ['fixe', Itinerance.Fixe, false],
  ])('cochent l’itinérance d’un lieu %s', (_cas, itinerance, coche) => {
    expect(
      informationsGenerales(lieu({ itinerance: Itinerances([itinerance]) }))
        .lieuItinerant,
    ).toBe(coche)
  })

  it('préparent une adresse BAN vide pour un lieu sans adresse', () => {
    expect(informationsGenerales(lieu({})).adresseBan).toMatchObject({
      nom: '',
      commune: '',
      codePostal: '',
    })
  })

  it('reprennent le complément d’adresse du lieu', () => {
    expect(
      informationsGenerales(
        lieu({
          adresse: Adresse({
            voie: '12 rue de la Paix',
            commune: 'Reims',
            code_postal: '51100',
            complement_adresse: 'Bâtiment B',
          }),
        }),
      ).complementAdresse,
    ).toBe('Bâtiment B')
  })
})
