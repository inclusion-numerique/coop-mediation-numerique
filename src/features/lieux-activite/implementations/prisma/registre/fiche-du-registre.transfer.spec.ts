import {
  Adresse,
  FicheAccesLibre,
  Localisation,
  Nom,
} from '@gouvfr-anct/lieux-de-mediation-numerique'
import { describe, expect, it } from 'vitest'
import type { Fiche } from '../../../domain/fiche'
import { BanId } from '../../../domain/identifiants/ban-id'
import type { InscriptionPourLaFiche } from './fiche-du-registre.select'
import {
  adresseDeLInscription,
  ficheDuRegistre,
  reperageDeLInscription,
} from './fiche-du-registre.transfer'

const adresseDuRegistre = {
  id: 1,
  clefInterop: '51454_3500_00012',
  numeroVoie: 12,
  repetition: null,
  nomVoie: 'rue Foch',
  nomCommune: 'Reims',
  codePostal: '51100',
  codeInsee: '51454',
  codeBan: null,
}

const inscription = (
  surcharge: Partial<InscriptionPourLaFiche> = {},
): InscriptionPourLaFiche => ({
  nom: 'Espace numérique',
  nomUsage: null,
  complementAdresse: null,
  visiblePourCartographieNationale: true,
  ficheAccesLibre: null,
  priseRdv: null,
  horaires: null,
  presentationResume: null,
  presentationDetail: null,
  siretALEnrichissement: null,
  structureCartographieNationaleId: null,
  contact: {},
  typologies: [],
  services: [],
  publicsSpecifiquementAdresses: [],
  priseEnChargeSpecifique: [],
  modalitesAcces: [],
  fraisACharge: [],
  itinerance: [],
  dispositifProgrammesNationaux: [],
  formationsLabels: [],
  autresFormationsLabels: [],
  modalitesAccompagnement: [],
  source: null,
  updatedAtCarto: null,
  updatedAtCoop: null,
  updatedAtMin: null,
  adresse: adresseDuRegistre,
  ...surcharge,
})

const adresseCoop = Adresse({
  voie: '3 place Royale',
  commune: 'Reims',
  code_postal: '51100',
})

const horsDuRegistre: Pick<Fiche, 'pivot' | 'localisation' | 'adresse'> = {
  pivot: null,
  localisation: Localisation({ latitude: 49.25, longitude: 4.03 }),
  adresse: adresseCoop,
}

describe('l’adresse que porte une inscription', () => {
  it('recompose la voie que l’Entrepôt éclate', () => {
    expect(adresseDeLInscription(inscription())?.voie).toBe('12 rue Foch')
  })

  it('y joint le complément quand la coop en a posé un', () => {
    expect(
      adresseDeLInscription(inscription({ complementAdresse: 'Bâtiment C' }))
        ?.complement_adresse,
    ).toBe('Bâtiment C')
  })

  it('ne rend rien quand l’inscription n’est reliée à aucune adresse', () => {
    expect(adresseDeLInscription(inscription({ adresse: null }))).toBeNull()
  })

  it('ne rend rien d’une adresse que le standard refuse', () => {
    expect(
      adresseDeLInscription(
        inscription({
          adresse: { ...adresseDuRegistre, numeroVoie: null, nomVoie: null },
        }),
      ),
    ).toBeNull()
  })
})

describe('le repérage que porte une inscription', () => {
  it('situe le lieu à l’adresse du registre', () => {
    expect(reperageDeLInscription(inscription(), null).adresse?.voie).toBe(
      '12 rue Foch',
    )
  })

  it('prend la clef d’interopérabilité BAN de l’adresse', () => {
    expect(reperageDeLInscription(inscription(), null).banId).toBe(
      BanId('51454_3500_00012'),
    )
  })

  it('ne porte aucune clef BAN quand l’adresse n’en a pas', () => {
    expect(
      reperageDeLInscription(
        inscription({ adresse: { ...adresseDuRegistre, clefInterop: null } }),
        null,
      ).banId,
    ).toBeNull()
  })

  it('porte la position lue au registre', () => {
    expect(
      reperageDeLInscription(
        inscription(),
        Localisation({ latitude: 49.26, longitude: 4.04 }),
      ).localisation,
    ).toEqual({ latitude: 49.26, longitude: 4.04 })
  })

  it('ne porte aucune clef BAN quand l’inscription n’a pas d’adresse', () => {
    expect(
      reperageDeLInscription(inscription({ adresse: null }), null).banId,
    ).toBeNull()
  })
})

describe('la fiche que le registre décrit', () => {
  it('prend le nom du registre', () => {
    expect(ficheDuRegistre(inscription(), horsDuRegistre).nom).toBe(
      Nom('Espace numérique'),
    )
  })

  it('tient d’ailleurs le SIRET, l’adresse et la position', () => {
    const { pivot, adresse, localisation } = ficheDuRegistre(
      inscription(),
      horsDuRegistre,
    )

    expect({ pivot, adresse, localisation }).toEqual(horsDuRegistre)
  })

  it('assemble la présentation de ses deux colonnes', () => {
    expect(
      ficheDuRegistre(
        inscription({
          presentationResume: 'Un résumé',
          presentationDetail: 'Un détail',
        }),
        horsDuRegistre,
      ).presentation,
    ).toEqual({ resume: 'Un résumé', detail: 'Un détail' })
  })

  it('ne présente rien quand les deux colonnes sont vides', () => {
    expect(
      ficheDuRegistre(
        inscription({ presentationResume: '  ', presentationDetail: null }),
        horsDuRegistre,
      ).presentation,
    ).toBeNull()
  })

  it('garde les liens que le standard reconnaît et laisse tomber les autres', () => {
    const fiche = ficheDuRegistre(
      inscription({
        ficheAccesLibre: 'https://acceslibre.beta.gouv.fr/app/erp/le-lieu',
        priseRdv: 'appelez-nous',
      }),
      horsDuRegistre,
    )

    expect(fiche.ficheAccesLibre).toBe(
      FicheAccesLibre('https://acceslibre.beta.gouv.fr/app/erp/le-lieu'),
    )
    expect(fiche.priseRdv).toBeNull()
  })

  it('laisse tomber une fiche d’accessibilité qui ne mène pas à Accès Libre', () => {
    expect(
      ficheDuRegistre(
        inscription({ ficheAccesLibre: 'https://acceslibre.fr/fiche' }),
        horsDuRegistre,
      ).ficheAccesLibre,
    ).toBeNull()
  })

  it('ne retient pas des horaires qui ne disent rien', () => {
    expect(
      ficheDuRegistre(inscription({ horaires: '   ' }), horsDuRegistre)
        .horaires,
    ).toBeNull()
  })

  it('traduit les nomenclatures du registre vers celles du standard', () => {
    const fiche = ficheDuRegistre(
      inscription({ services: ['AideAuxDemarchesAdministratives'] }),
      horsDuRegistre,
    )

    expect(fiche.services).toEqual(['Aide aux démarches administratives'])
  })
})
