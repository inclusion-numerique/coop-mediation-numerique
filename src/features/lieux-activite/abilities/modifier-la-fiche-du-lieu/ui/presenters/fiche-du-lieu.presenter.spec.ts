import {
  Adresse,
  Contact,
  Courriel,
  DispositifProgrammesNationaux,
  FormationsLabels,
  FraisACharge,
  Horaires,
  Itinerance,
  Itinerances,
  ModaliteAcces,
  ModalitesAcces,
  ModalitesAccompagnement,
  Nom,
  Pivot,
  PrisesEnChargeSpecifiques,
  PublicSpecifiquementAdresse,
  PublicsSpecifiquementAdresses,
  Services,
  Typologie,
  Typologies,
  Url,
} from '@gouvfr-anct/lieux-de-mediation-numerique'
import { describe, expect, it } from 'vitest'
import { NomAffiche } from '@/libraries/nom-affiche'
import { IdsCartographieNationale } from '../../../../domain/cartographie-nationale/ids-cartographie-nationale'
import { VisibiliteCartographie } from '../../../../domain/cartographie-nationale/visibilite-cartographie'
import { LieuId } from '../../../../domain/identifiants/lieu-id'
import type { Lieu } from '../../../../domain/lieu'
import {
  ModificationInconnue,
  ModifieParSource,
  SourceCartographie,
} from '../../../../domain/registre/tracabilite'
import {
  type FicheDuLieu,
  NombreDActivites,
  NombreDeMediateurs,
  type PartageDuLieu,
} from '../../domain'
import { ficheAffichee } from './fiche-du-lieu.presenter'

const lieu: Lieu = {
  id: LieuId('550e8400-e29b-41d4-a716-446655440000'),
  fiche: {
    nom: Nom('Espace numérique'),
    pivot: null,
    adresse: Adresse({
      voie: '12 rue de la Paix',
      commune: 'Reims',
      code_postal: '51100',
    }),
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
  },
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
}

const DERNIERE_MODIFICATION_COOP = new Date('2026-08-01T00:00:00Z')

const personneDAutre: PartageDuLieu = {
  autresMediateurs: NombreDeMediateurs(0),
  activites: NombreDActivites(0),
}

const afficher = (fiche: Lieu['fiche']) => {
  const consultee: FicheDuLieu = {
    lieu: { ...lieu, fiche },
    auteurDerniereModification: null,
    derniereModificationCoop: DERNIERE_MODIFICATION_COOP,
    coop: lieu,
    partage: personneDAutre,
  }

  return ficheAffichee(consultee)
}

describe('mise en forme de la fiche pour l’écran', () => {
  it('nomme le producteur quand la dernière main n’est pas la nôtre', () => {
    const affichee = ficheAffichee({
      lieu: {
        ...lieu,
        tracabilite: {
          ...lieu.tracabilite,
          derniereModification: ModifieParSource(
            new Date('2026-09-01T00:00:00Z'),
            SourceCartographie('dora'),
          ),
        },
      },
      auteurDerniereModification: null,
      derniereModificationCoop: DERNIERE_MODIFICATION_COOP,
      coop: lieu,
      partage: personneDAutre,
    })

    expect(affichee.misAJourPar).toBe('dora')
  })

  it('annonce la reprise avec les deux dates, la sienne et la nôtre', () => {
    const affichee = ficheAffichee({
      lieu: {
        ...lieu,
        tracabilite: {
          ...lieu.tracabilite,
          derniereModification: ModifieParSource(
            new Date('2026-09-01T00:00:00Z'),
            SourceCartographie('dora'),
          ),
        },
      },
      auteurDerniereModification: null,
      derniereModificationCoop: DERNIERE_MODIFICATION_COOP,
      coop: lieu,
      partage: personneDAutre,
    })

    expect(affichee.repriseExterne).toEqual({
      source: 'dora',
      le: new Date('2026-09-01T00:00:00Z'),
      votreDerniereModificationLe: DERNIERE_MODIFICATION_COOP,
      differences: [],
    })
  })

  it('met en mots ce que la source a change, l’absence comprise', () => {
    const { repriseExterne } = ficheAffichee({
      lieu: {
        ...lieu,
        fiche: {
          ...lieu.fiche,
          horaires: Horaires('Tu 14:00-18:00'),
          nom: Nom('Autre'),
        },
        tracabilite: {
          ...lieu.tracabilite,
          derniereModification: ModifieParSource(
            new Date('2026-09-01T00:00:00Z'),
            SourceCartographie('dora'),
          ),
        },
      },
      auteurDerniereModification: null,
      derniereModificationCoop: DERNIERE_MODIFICATION_COOP,
      coop: lieu,
      partage: personneDAutre,
    })

    expect(repriseExterne?.differences).toEqual([
      {
        champ: 'nom',
        libelle: 'Nom',
        aTrancher: true,
        coop: { _tag: 'Texte', texte: 'Espace numérique' },
        registre: { _tag: 'Texte', texte: 'Autre' },
      },
      {
        champ: 'horaires',
        libelle: 'Horaires',
        aTrancher: true,
        coop: { _tag: 'Absente' },
        registre: { _tag: 'Horaires', osm: 'Tu 14:00-18:00' },
      },
    ])
  })

  it('signale une adresse et une visibilité reprises, seule la visibilité à trancher', () => {
    const { repriseExterne } = ficheAffichee({
      lieu: {
        ...lieu,
        fiche: {
          ...lieu.fiche,
          adresse: Adresse({
            voie: '3 avenue de la Gare',
            commune: 'Reims',
            code_postal: '51100',
          }),
        },
        visibilite: VisibiliteCartographie('NonPublie'),
        tracabilite: {
          ...lieu.tracabilite,
          derniereModification: ModifieParSource(
            new Date('2026-09-01T00:00:00Z'),
            SourceCartographie('dora'),
          ),
        },
      },
      auteurDerniereModification: null,
      derniereModificationCoop: DERNIERE_MODIFICATION_COOP,
      coop: { ...lieu, visibilite: VisibiliteCartographie('Publie') },
      partage: personneDAutre,
    })

    expect(repriseExterne?.differences).toMatchObject([
      {
        champ: 'adresse',
        aTrancher: false,
        registre: { _tag: 'Texte', texte: '3 avenue de la Gare, 51100 Reims' },
      },
      {
        champ: 'visibilite',
        aTrancher: true,
        registre: {
          _tag: 'Texte',
          texte: 'Masqué sur la cartographie nationale',
        },
      },
    ])
  })

  it('empile une liste de plusieurs valeurs, garde une seule en texte', () => {
    const { repriseExterne } = ficheAffichee({
      lieu: {
        ...lieu,
        fiche: {
          ...lieu.fiche,
          publicsSpecifiquementAdresses: PublicsSpecifiquementAdresses([
            PublicSpecifiquementAdresse.Jeunes,
            PublicSpecifiquementAdresse.Seniors,
          ]),
          typologies: Typologies([Typologie.BIB]),
        },
        tracabilite: {
          ...lieu.tracabilite,
          derniereModification: ModifieParSource(
            new Date('2026-09-01T00:00:00Z'),
            SourceCartographie('dora'),
          ),
        },
      },
      auteurDerniereModification: null,
      derniereModificationCoop: DERNIERE_MODIFICATION_COOP,
      coop: lieu,
      partage: personneDAutre,
    })

    const parChamp = new Map(
      repriseExterne?.differences.map(({ champ, registre }) => [
        champ,
        registre,
      ]),
    )

    expect(parChamp.get('publicsSpecifiquementAdresses')).toEqual({
      _tag: 'Liste',
      valeurs: ['Jeunes', 'Seniors'],
    })
    expect(parChamp.get('typologies')).toEqual({
      _tag: 'Texte',
      texte: 'BIB',
    })
  })

  it.each<[string, Lieu['fiche']['adresse'], string]>([
    [
      'du code INSEE de son adresse',
      Adresse({
        voie: '12 rue de la Paix',
        commune: 'Reims',
        code_postal: '51100',
        code_insee: '51454',
      }),
      '51',
    ],
    ['par défaut sans code INSEE', lieu.fiche.adresse, '75'],
    ['par défaut sans adresse', null, '75'],
  ])('situe le lieu dans un département %s', (_cas, adresse, departement) => {
    expect(afficher({ ...lieu.fiche, adresse }).departementCode).toBe(
      departement,
    )
  })

  it('sait que la cartographie nationale ne connaît pas un lieu sans identifiant', () => {
    expect(afficher(lieu.fiche).connuDeLaCartographie).toBe(false)
  })

  it('sait que la cartographie nationale connaît un lieu qui y a un identifiant', () => {
    expect(
      ficheAffichee({
        lieu: {
          ...lieu,
          idsCartographieNationale: IdsCartographieNationale('dora__abc'),
        },
        auteurDerniereModification: null,
        derniereModificationCoop: DERNIERE_MODIFICATION_COOP,
        coop: lieu,
        partage: personneDAutre,
      }).connuDeLaCartographie,
    ).toBe(true)
  })

  it('ne signale aucune reprise quand la coop a la main', () => {
    expect(afficher(lieu.fiche).repriseExterne).toBeNull()
  })

  it('garde l’auteur coop quand c’est lui qui a modifié en dernier', () => {
    const affichee = ficheAffichee({
      lieu,
      auteurDerniereModification: NomAffiche('Édith Piaf'),
      derniereModificationCoop: DERNIERE_MODIFICATION_COOP,
      coop: lieu,
      partage: personneDAutre,
    })

    expect(affichee.misAJourPar).toBe('Édith Piaf')
  })

  it('déduit « tout public » de l’absence de public visé', () => {
    expect(afficher(lieu.fiche).typesDePublicsAccueillis.toutPublic).toBe(true)
  })

  it('ne dit plus « tout public » dès qu’un public est visé', () => {
    const affichee = afficher({
      ...lieu.fiche,
      publicsSpecifiquementAdresses: PublicsSpecifiquementAdresses([
        PublicSpecifiquementAdresse.Jeunes,
      ]),
    })

    expect(affichee.typesDePublicsAccueillis.toutPublic).toBe(false)
    expect(
      affichee.typesDePublicsAccueillis.publicsSpecifiquementAdresses,
    ).toEqual(['Jeunes'])
  })

  it('affiche le SIRET du pivot, et rien quand il n’y en a pas', () => {
    const parSiret = afficher({ ...lieu.fiche, pivot: Pivot('55217862900135') })
    const sansPivot = afficher({ ...lieu.fiche, pivot: null })

    expect(parSiret.informationsGenerales.siret).toBe('55217862900135')
    expect(sansPivot.informationsGenerales.siret).toBeNull()
  })

  it('rejoint les sites web dans l’ordre que le standard leur donne', () => {
    const affichee = afficher({
      ...lieu.fiche,
      contact: Contact({
        site_web: [
          Url('https://un.example.fr'),
          Url('https://deux.example.fr'),
        ],
      }),
    })

    expect(affichee.informationsPratiques.siteWeb).toBe(
      'https://deux.example.fr|https://un.example.fr',
    )
  })

  it('rend l’itinérance en tri-état pour la case à cocher', () => {
    expect(afficher(lieu.fiche).informationsGenerales.lieuItinerant).toBeNull()
    expect(
      afficher({
        ...lieu.fiche,
        itinerance: Itinerances([Itinerance.Itinerant]),
      }).informationsGenerales.lieuItinerant,
    ).toBe(true)
    expect(
      afficher({ ...lieu.fiche, itinerance: Itinerances([Itinerance.Fixe]) })
        .informationsGenerales.lieuItinerant,
    ).toBe(false)
  })

  it('recompose les cases des modalités d’accès et leurs moyens', () => {
    const affichee = afficher({
      ...lieu.fiche,
      modalitesAcces: ModalitesAcces([
        ModaliteAcces.Telephoner,
        ModaliteAcces.ContacterParMail,
      ]),
      contact: Contact({
        telephone: '+33180059880',
        courriels: [Courriel('contact@example.fr')],
      }),
    })

    expect(affichee.modalitesAccesAuService).toMatchObject({
      surPlace: false,
      parTelephone: true,
      numeroTelephone: '+33180059880',
      parMail: true,
      adresseMail: 'contact@example.fr',
    })
  })
})

describe('le partage du lieu à l’écran', () => {
  const consultee = (partage: PartageDuLieu): FicheDuLieu => ({
    lieu,
    auteurDerniereModification: null,
    derniereModificationCoop: DERNIERE_MODIFICATION_COOP,
    coop: lieu,
    partage,
  })

  it('ne dit rien quand personne d’autre n’exerce dans le lieu', () => {
    expect(ficheAffichee(consultee(personneDAutre)).partage).toBeNull()
  })

  it('compte les autres médiateurs et les activités, accordés au nombre', () => {
    expect(
      ficheAffichee(
        consultee({
          autresMediateurs: NombreDeMediateurs(1),
          activites: NombreDActivites(1),
        }),
      ).partage,
    ).toEqual({
      message:
        '1 autre médiateur exerce dans ce lieu et 1 activité y est rattachée.',
    })

    expect(
      ficheAffichee(
        consultee({
          autresMediateurs: NombreDeMediateurs(3),
          activites: NombreDActivites(0),
        }),
      ).partage,
    ).toEqual({
      message:
        '3 autres médiateurs exercent dans ce lieu et 0 activité y est rattachée.',
    })

    expect(
      ficheAffichee(
        consultee({
          autresMediateurs: NombreDeMediateurs(2),
          activites: NombreDActivites(1396),
        }),
      ).partage,
    ).toEqual({
      message:
        '2 autres médiateurs exercent dans ce lieu et 1\u202f396 activités y sont rattachées.',
    })
  })
})
