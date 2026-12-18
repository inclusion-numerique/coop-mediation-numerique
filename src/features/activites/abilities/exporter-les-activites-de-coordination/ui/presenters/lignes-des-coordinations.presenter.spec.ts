import { describe, expect, it } from 'vitest'
import {
  type ActiviteDeCoordination,
  ActiviteDeCoordinationId,
  CoordinateurId,
  type CriteresDesCoordinations,
  DateDActivite,
  DureeEnMinutes,
  EchelonTerritorial,
  Effectif,
  Initiative,
  NomDeLActivite,
  NomDeStructure,
  NomDeTag,
  Notes,
  Organisateur,
  Precision,
  TagId,
  ThematiqueDAnimation,
  TypeDActiviteDeCoordination,
  TypeDAnimation,
  TypeDEvenement,
  TypeDeStructurePartenaire,
} from '../../../../domain'
import { lignesDesCoordinations } from './lignes-des-coordinations.presenter'

const TAG = {
  id: TagId('6f1c2a4e-8b3d-4c5e-9f7a-1b2c3d4e5f60'),
  nom: NomDeTag('Été'),
}

const commun = {
  id: ActiviteDeCoordinationId('0e7c3a52-4d1b-4f6a-8e9d-2c3b4a5d6e7f'),
  date: DateDActivite('2026-06-01'),
  coordinateurId: CoordinateurId('9e7c3a52-4d1b-4f6a-8e9d-2c3b4a5d6e7f'),
  tags: [TAG],
  notes: null,
  creation: new Date('2026-06-01T10:00:00Z'),
  modification: new Date('2026-06-01T10:00:00Z'),
}

const partenariat: ActiviteDeCoordination = {
  ...commun,
  _tag: 'Partenariat',
  nom: NomDeLActivite('Convention'),
  natures: { valeurs: [], autre: Precision('Mutualisation') },
  structuresPartenaires: [
    {
      nom: NomDeStructure('Mairie'),
      type: { _tag: 'Liste', valeur: TypeDeStructurePartenaire('Commune') },
    },
  ],
  echelon: null,
}

const animation: ActiviteDeCoordination = {
  ...commun,
  _tag: 'Animation',
  duree: DureeEnMinutes(60),
  typeDAnimation: { _tag: 'Liste', valeur: TypeDAnimation('Webinaire') },
  thematiques: { valeurs: [ThematiqueDAnimation('Reseau')], autre: null },
  initiative: null,
  intervenants: {
    mediateurs: Effectif(4),
    structures: Effectif(0),
    autresActeurs: Effectif(0),
  },
}

const lignesDuTableau = (
  activites: readonly ActiviteDeCoordination[],
  criteres: CriteresDesCoordinations = { periode: null, types: [], tags: [] },
) => {
  const { lignes, filtres } = lignesDesCoordinations({
    activites,
    criteres,
    tags: [TAG],
    fuseau: 'Europe/Paris',
  })
  return { valeurs: filtres, lignes }
}

describe('lignes des activités de coordination', () => {
  it('écrit « / » dans les colonnes sans objet pour le type', () => {
    const [ligne] = lignesDuTableau([partenariat]).lignes

    expect(ligne?.slice(1, 15)).toEqual([
      'Partenariat',
      '/',
      '/',
      '/',
      '/',
      '/',
      'Convention',
      'Autre : Mutualisation',
      '/',
      'Mairie',
      'Une commune',
      '',
      '/',
      '/',
    ])
    expect(ligne?.[15]).toBe('Été')
  })

  it('date l’enregistrement dans le fuseau de l’auteur', () => {
    const [ligne] = lignesDuTableau([partenariat]).lignes

    expect(ligne?.[17]).toBe('01/06/2026 à 12:00')
  })

  it('reprend les intervenants d’une animation', () => {
    const [ligne] = lignesDuTableau([animation]).lignes

    expect(ligne?.slice(2, 8)).toEqual([60, '/', 4, 0, 0, '/'])
  })

  it('résume les filtres appliqués', () => {
    const { valeurs } = lignesDuTableau([], {
      periode: null,
      types: [
        TypeDActiviteDeCoordination('Animation'),
        TypeDActiviteDeCoordination('Evenement'),
      ],
      tags: [TAG.id],
    })

    expect(valeurs).toEqual(
      expect.arrayContaining([
        ['Période', '-'],
        ['Type d’activité', 'Animation, Évènement'],
        ['Tags', 'Été'],
      ]),
    )
  })

  it('écrit toutes les colonnes d’un évènement', () => {
    const [ligne] = lignesDuTableau([
      {
        ...commun,
        _tag: 'Evenement',
        nom: NomDeLActivite('Forum'),
        typeDEvenement: {
          _tag: 'Liste',
          valeur: TypeDEvenement('GrandPublic'),
        },
        organisateurs: {
          valeurs: [Organisateur('Commune'), Organisateur('Epci')],
          autre: Precision('Collectif'),
        },
        echelon: EchelonTerritorial('Departemental'),
        participants: Effectif(30),
        tags: [TAG, { ...TAG, nom: NomDeTag('Hiver') }],
        notes: Notes('<p>Salle comble</p>'),
        modification: new Date('2026-06-02T08:30:00Z'),
      },
    ]).lignes

    expect(ligne).toEqual([
      new Date('2026-06-01T00:00:00.000Z'),
      'Évènement',
      '/',
      30,
      '/',
      '/',
      '/',
      'Forum',
      'Évènement grand public (Ex : Forums, salons, journées départementales, ateliers collectifs...)',
      'Une commune\nUn EPCI\nAutre : Collectif',
      '/',
      '/',
      'Départemental',
      '/',
      '/',
      'Été\nHiver',
      'Salle comble',
      '01/06/2026 à 12:00',
      '02/06/2026 à 10:30',
      commun.id,
    ])
  })

  it('écrit toutes les colonnes d’une animation', () => {
    const [ligne] = lignesDuTableau([
      {
        ...animation,
        initiative: Initiative('Demande'),
        intervenants: {
          mediateurs: Effectif(1),
          structures: Effectif(2),
          autresActeurs: Effectif(3),
        },
      },
    ]).lignes

    expect(ligne?.slice(2, 15)).toEqual([
      60,
      '/',
      1,
      2,
      3,
      '/',
      'Webinaire',
      '/',
      '/',
      '/',
      '/',
      'Réponse à un besoin/une problématique',
      'Maillage territorial - faire réseau / créer du lien',
    ])
  })

  it('écrit les structures partenaires et l’échelon d’un partenariat', () => {
    const [ligne] = lignesDuTableau([
      {
        ...partenariat,
        nom: null,
        structuresPartenaires: [
          {
            nom: NomDeStructure('Mairie'),
            type: {
              _tag: 'Liste',
              valeur: TypeDeStructurePartenaire('Commune'),
            },
          },
          {
            nom: NomDeStructure('Club'),
            type: { _tag: 'Autre', precision: Precision('Club sportif') },
          },
        ],
        echelon: EchelonTerritorial('Communal'),
      },
    ]).lignes

    expect(ligne?.slice(7, 15)).toEqual([
      '',
      'Autre : Mutualisation',
      '/',
      'Mairie\nClub',
      'Une commune\nAutre : Club sportif',
      'Communal',
      '/',
      '/',
    ])
  })

  it('résume une période et l’absence de type et de tag', () => {
    const { filtres } = lignesDesCoordinations({
      activites: [],
      criteres: {
        periode: {
          du: new Date('2026-01-01T00:00:00.000Z'),
          au: new Date('2026-01-31T00:00:00.000Z'),
        },
        types: [],
        tags: [],
      },
      tags: [],
      fuseau: 'Europe/Paris',
    })

    expect(filtres).toEqual([
      ['Période', '2026-01-01 - 2026-01-31'],
      ['Type d’activité', '-'],
      ['Tags', '-'],
    ])
  })

  it('laisse vides les notes absentes et une modification confondue avec l’enregistrement', () => {
    const [ligne] = lignesDuTableau([partenariat]).lignes

    expect(ligne?.slice(16, 19)).toEqual(['', '01/06/2026 à 12:00', ''])
  })

  it('résume plusieurs tags', () => {
    const { filtres } = lignesDesCoordinations({
      activites: [],
      criteres: { periode: null, types: [], tags: [] },
      tags: [TAG, { ...TAG, nom: NomDeTag('Hiver') }],
      fuseau: 'Europe/Paris',
    })

    expect(filtres.at(-1)).toEqual(['Tags', 'Été, Hiver'])
  })
})
