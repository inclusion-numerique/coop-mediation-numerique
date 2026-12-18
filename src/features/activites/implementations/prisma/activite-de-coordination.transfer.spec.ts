import { describe, expect, it } from 'vitest'
import {
  type ActiviteDeCoordination,
  ActiviteDeCoordinationId,
  type Animation,
  CoordinateurId,
  DateDActivite,
  DureeEnMinutes,
  EchelonTerritorial,
  Effectif,
  type Evenement,
  Initiative,
  NatureDePartenariat,
  NomDeLActivite,
  NomDeStructure,
  NomDeTag,
  Notes,
  Organisateur,
  type Partenariat,
  Precision,
  TagId,
  ThematiqueDAnimation,
  TypeDActiviteDeCoordination,
  TypeDAnimation,
  TypeDEvenement,
  TypeDeStructurePartenaire,
} from '../../domain'
import {
  ActiviteDeCoordinationIllisible,
  type ActiviteDeCoordinationRow,
  activiteDeCoordinationDe,
  activiteDeCoordinationVersLaBase,
  filtreDesCoordinations,
} from './activite-de-coordination.transfer'

const instant = new Date('2026-11-10T09:00:00.000Z')

const commun = {
  id: ActiviteDeCoordinationId('b0000000-0000-4000-8000-000000000001'),
  coordinateurId: CoordinateurId('c0000000-0000-4000-8000-000000000001'),
  date: DateDActivite('2026-11-10'),
  tags: [],
  notes: null,
  creation: instant,
  modification: instant,
}

const animation: Animation = {
  ...commun,
  _tag: 'Animation',
  duree: DureeEnMinutes(120),
  typeDAnimation: { _tag: 'Liste', valeur: TypeDAnimation('Webinaire') },
  thematiques: { valeurs: [ThematiqueDAnimation('Reseau')], autre: null },
  initiative: null,
  intervenants: {
    mediateurs: Effectif(3),
    structures: Effectif(0),
    autresActeurs: Effectif(0),
  },
}

const evenement: Evenement = {
  ...commun,
  _tag: 'Evenement',
  nom: null,
  typeDEvenement: { _tag: 'Liste', valeur: TypeDEvenement('NecLocal') },
  organisateurs: { valeurs: [Organisateur('Commune')], autre: null },
  echelon: null,
  participants: Effectif(0),
}

const partenariat: Partenariat = {
  ...commun,
  _tag: 'Partenariat',
  nom: null,
  natures: { valeurs: [NatureDePartenariat('RDVElu')], autre: null },
  structuresPartenaires: [
    {
      nom: NomDeStructure('Mairie'),
      type: { _tag: 'Liste', valeur: TypeDeStructurePartenaire('Commune') },
    },
  ],
  echelon: null,
}

const allerRetour = (activite: ActiviteDeCoordination) =>
  activiteDeCoordinationDe(activiteDeCoordinationVersLaBase(activite))

describe('transfer de l’activité de coordination', () => {
  it.each<[string, ActiviteDeCoordination]>([
    ['une animation minimale', animation],
    [
      'une animation complète',
      {
        ...animation,
        tags: [
          {
            id: TagId('f0000000-0000-4000-8000-000000000001'),
            nom: NomDeTag('Réseau'),
          },
        ],
        notes: Notes('<p>Bilan du trimestre</p>'),
        typeDAnimation: {
          _tag: 'Autre',
          precision: Precision('Séminaire'),
        },
        thematiques: {
          valeurs: [
            ThematiqueDAnimation('Partage'),
            ThematiqueDAnimation('RH'),
          ],
          autre: Precision('Achats groupés'),
        },
        initiative: Initiative('Demande'),
        intervenants: {
          mediateurs: Effectif(3),
          structures: Effectif(2),
          autresActeurs: Effectif(1),
        },
      },
    ],
    ['un évènement minimal', evenement],
    [
      'un évènement complet',
      {
        ...evenement,
        nom: NomDeLActivite('Forum'),
        typeDEvenement: { _tag: 'Autre', precision: Precision('Salon') },
        organisateurs: {
          valeurs: [Organisateur('Commune'), Organisateur('Hub')],
          autre: Precision('Médiathèque'),
        },
        echelon: EchelonTerritorial('Departemental'),
        participants: Effectif(40),
      },
    ],
    [
      'un évènement organisé seulement par un « autre »',
      {
        ...evenement,
        organisateurs: { valeurs: [], autre: Precision('Médiathèque') },
      },
    ],
    ['un partenariat minimal', partenariat],
    [
      'un partenariat complet',
      {
        ...partenariat,
        nom: NomDeLActivite('Convention'),
        natures: {
          valeurs: [NatureDePartenariat('Subvention')],
          autre: Precision('Mutualisation'),
        },
        structuresPartenaires: [
          ...partenariat.structuresPartenaires,
          {
            nom: NomDeStructure('Collectif'),
            type: { _tag: 'Autre', precision: Precision('Collectif citoyen') },
          },
        ],
        echelon: EchelonTerritorial('Communal'),
      },
    ],
  ])('relit %s à l’identique', (_, activite) => {
    expect(allerRetour(activite)).toEqual(activite)
  })

  it('efface les colonnes des autres types', () => {
    expect(activiteDeCoordinationVersLaBase(evenement)).toMatchObject({
      duree: null,
      typeAnimation: null,
      thematiquesAnimation: [],
      naturePartenariat: [],
      structuresPartenaires: null,
    })
  })

  describe('lecture stricte', () => {
    const ligne = (
      activite: ActiviteDeCoordination,
      modification: Partial<ActiviteDeCoordinationRow>,
    ): ActiviteDeCoordinationRow => ({
      ...activiteDeCoordinationVersLaBase(activite),
      ...modification,
    })

    it('relit une animation historique sans thématique', () => {
      expect(
        activiteDeCoordinationDe(
          ligne(animation, { thematiquesAnimation: [] }),
        ),
      ).toMatchObject({ thematiques: { valeurs: [], autre: null } })
    })

    it('lit une note vide en texte riche comme une absence', () => {
      expect(
        activiteDeCoordinationDe(ligne(animation, { notes: '<p></p>' })).notes,
      ).toBeNull()
    })

    it.each<[string, string]>([
      ['vide', ''],
      ['faite d’espaces', '  '],
    ])('lit un nom %s comme une absence', (_, nom) => {
      expect(activiteDeCoordinationDe(ligne(evenement, { nom }))).toEqual(
        evenement,
      )
    })

    it('ignore une précision de type de structure qui n’est pas un texte', () => {
      expect(
        activiteDeCoordinationDe(
          ligne(partenariat, {
            structuresPartenaires: [
              { nom: 'Mairie', type: 'Commune', typeAutre: 5 },
            ],
          }),
        ),
      ).toEqual(partenariat)
    })

    it.each<[string, ActiviteDeCoordinationRow]>([
      [
        'une animation sans intervenant',
        ligne(animation, {
          mediateurs: 0,
          structures: null,
          autresActeurs: null,
        }),
      ],
      ['une animation sans durée', ligne(animation, { duree: null })],
      [
        'un évènement sans participants renseignés',
        ligne(evenement, { participants: null }),
      ],
      [
        'une structure partenaire sans nom',
        ligne(partenariat, { structuresPartenaires: [{ type: 'Commune' }] }),
      ],
    ])('refuse %s', (_, row) => {
      expect(() => activiteDeCoordinationDe(row)).toThrow()
    })

    it.each<[string, ActiviteDeCoordinationRow, string]>([
      [
        'une animation sans type',
        ligne(animation, { typeAnimation: null }),
        'choix absent',
      ],
      [
        'un « autre » à la précision faite d’espaces',
        ligne(animation, { typeAnimation: 'Autre', typeAnimationAutre: ' ' }),
        'précision « autre » absente',
      ],
      [
        'un « autre » sans précision',
        ligne(animation, { typeAnimation: 'Autre', typeAnimationAutre: null }),
        'précision « autre » absente',
      ],
      [
        'une précision de type sans « autre »',
        ligne(animation, { typeAnimationAutre: 'Séminaire' }),
        'précision sans « autre »',
      ],
      [
        'une précision de thématique sans « autre »',
        ligne(animation, { thematiqueAnimationAutre: 'Achats' }),
        'précision sans « autre »',
      ],
      [
        'une précision de thématique seule',
        ligne(animation, {
          thematiquesAnimation: [],
          thematiqueAnimationAutre: 'Achats',
        }),
        'précision sans « autre »',
      ],
      [
        'un champ d’évènement sur une animation',
        ligne(animation, { participants: 12 }),
        'participants hors de son type',
      ],
      [
        'une durée sur un évènement',
        ligne(evenement, { duree: 60 }),
        'duree hors de son type',
      ],
      [
        'une thématique d’animation sur un évènement',
        ligne(evenement, { thematiquesAnimation: ['Reseau'] }),
        'thematiquesAnimation hors de son type',
      ],
      [
        'un champ d’animation sur un partenariat',
        ligne(partenariat, { duree: 60 }),
        'duree hors de son type',
      ],
      [
        'un champ d’évènement sur un partenariat',
        ligne(partenariat, { participants: 12 }),
        'participants hors de son type',
      ],
      [
        'un évènement sans organisateur',
        ligne(evenement, { organisateurs: [] }),
        'AucunChoix',
      ],
      [
        'un partenariat sans structure partenaire',
        ligne(partenariat, { structuresPartenaires: [] }),
        'AucuneStructurePartenaire',
      ],
      [
        'un partenariat aux structures partenaires illisibles',
        ligne(partenariat, { structuresPartenaires: null }),
        'AucuneStructurePartenaire',
      ],
      [
        'une structure partenaire sans type',
        ligne(partenariat, { structuresPartenaires: [{ nom: 'Mairie' }] }),
        'choix absent',
      ],
      [
        'une structure partenaire au type qui n’est pas un texte',
        ligne(partenariat, {
          structuresPartenaires: [{ nom: 'Mairie', type: 3 }],
        }),
        'choix absent',
      ],
      [
        'une structure partenaire qui n’est pas un objet',
        ligne(partenariat, { structuresPartenaires: ['Mairie'] }),
        'structure partenaire',
      ],
      [
        'une structure partenaire nulle',
        ligne(partenariat, { structuresPartenaires: [null] }),
        'structure partenaire',
      ],
      [
        'une structure partenaire qui est une liste',
        ligne(partenariat, { structuresPartenaires: [['Mairie']] }),
        'structure partenaire',
      ],
    ])('refuse %s', (_, row, raison) => {
      expect(() => activiteDeCoordinationDe(row)).toThrow(
        `Activité de coordination ${row.id} illisible : ${raison}`,
      )
    })

    it('nomme l’erreur de lecture', () => {
      expect(new ActiviteDeCoordinationIllisible('a', 'b').name).toBe(
        'ActiviteDeCoordinationIllisible',
      )
    })

    it('signale l’activité illisible', () => {
      expect(() =>
        activiteDeCoordinationDe(ligne(animation, { typeAnimation: null })),
      ).toThrow(ActiviteDeCoordinationIllisible)
    })
  })

  describe('filtre des coordinations', () => {
    const coordinateurId = commun.coordinateurId

    it('garde les activités non supprimées du coordinateur sans critère', () => {
      expect(
        filtreDesCoordinations({
          coordinateurId,
          criteres: { periode: null, types: [], tags: [] },
        }),
      ).toEqual({ coordinateurId, suppression: null })
    })

    it('restreint aux types, aux tags et à la période choisis', () => {
      const du = new Date('2026-01-01T00:00:00.000Z')
      const au = new Date('2026-01-31T00:00:00.000Z')
      const tag = TagId('f0000000-0000-4000-8000-000000000001')
      expect(
        filtreDesCoordinations({
          coordinateurId,
          criteres: {
            periode: { du, au },
            types: [TypeDActiviteDeCoordination('Animation')],
            tags: [tag],
          },
        }),
      ).toEqual({
        coordinateurId,
        suppression: null,
        type: { in: ['Animation'] },
        tags: { some: { tagId: { in: [tag] } } },
        date: { gte: du, lte: au },
      })
    })
  })
})
