import { describe, expect, it } from 'vitest'
import {
  type ActiviteDeCoordination,
  ActiviteDeCoordinationId,
  CoordinateurId,
  DateDActivite,
  DureeEnMinutes,
  Effectif,
  type Evenement,
  NatureDePartenariat,
  NomDeStructure,
  Organisateur,
  type Partenariat,
  Precision,
  TypeDeStructurePartenaire,
} from '../../../domain'
import {
  autreAvecPrecision,
  autreOuPrecision,
  libelleCourtDuTypeDeStructure,
  objetsDe,
  organisateursDe,
  thematiquesDe,
} from './coordination.labels'

const commun = {
  id: ActiviteDeCoordinationId('b0000000-0000-4000-8000-000000000001'),
  coordinateurId: CoordinateurId('c0000000-0000-4000-8000-000000000001'),
  date: DateDActivite('2026-11-10'),
  tags: [],
  notes: null,
  creation: new Date('2026-11-10T09:00:00.000Z'),
  modification: new Date('2026-11-10T09:00:00.000Z'),
}

const animation: ActiviteDeCoordination = {
  ...commun,
  _tag: 'Animation',
  duree: DureeEnMinutes(60),
  typeDAnimation: { _tag: 'Autre', precision: Precision('Séminaire') },
  thematiques: { valeurs: [], autre: Precision('Achats groupés') },
  initiative: null,
  intervenants: {
    mediateurs: Effectif(1),
    structures: Effectif(0),
    autresActeurs: Effectif(0),
  },
}

const evenement: Evenement = {
  ...commun,
  _tag: 'Evenement',
  nom: null,
  typeDEvenement: { _tag: 'Autre', precision: Precision('Salon') },
  organisateurs: {
    valeurs: [Organisateur('Commune')],
    autre: Precision('Médiathèque'),
  },
  echelon: null,
  participants: Effectif(10),
}

const partenariat: Partenariat = {
  ...commun,
  _tag: 'Partenariat',
  nom: null,
  natures: {
    valeurs: [NatureDePartenariat('Subvention')],
    autre: Precision('Mutualisation'),
  },
  structuresPartenaires: [
    {
      nom: NomDeStructure('Mairie'),
      type: { _tag: 'Liste', valeur: TypeDeStructurePartenaire('Commune') },
    },
  ],
  echelon: null,
}

describe('libellés des activités de coordination', () => {
  it('nomme « Autre » une précision absente', () => {
    expect(autreOuPrecision(null)).toBe('Autre')
  })

  it('reprend seule une précision présente', () => {
    expect(autreOuPrecision('Séminaire')).toBe('Séminaire')
  })

  it('nomme « Autre » sans précision', () => {
    expect(autreAvecPrecision(null)).toBe('Autre')
  })

  it('précise « Autre » d’une précision présente', () => {
    expect(autreAvecPrecision('Séminaire')).toBe('Autre : Séminaire')
  })

  it.each<[string, ActiviteDeCoordination, readonly string[]]>([
    ['d’une animation', animation, ['Séminaire']],
    ['d’un évènement', evenement, ['Salon']],
    [
      'd’un partenariat',
      partenariat,
      ['Recherche de subvention', 'Mutualisation'],
    ],
  ])('donne l’objet %s', (_, activite, attendus) => {
    expect(objetsDe(autreOuPrecision)(activite)).toEqual(attendus)
  })

  it('donne les thématiques d’une animation', () => {
    expect(thematiquesDe(autreOuPrecision)(animation)).toEqual([
      'Achats groupés',
    ])
  })

  it('ne donne pas de thématique hors animation', () => {
    expect(thematiquesDe(autreOuPrecision)(evenement)).toEqual([])
  })

  it('donne les organisateurs d’un évènement', () => {
    expect(organisateursDe(autreOuPrecision)(evenement)).toEqual([
      'Une commune',
      'Médiathèque',
    ])
  })

  it('ne donne pas d’organisateur hors évènement', () => {
    expect(organisateursDe(autreOuPrecision)(partenariat)).toEqual([])
  })

  it('abrège le type d’une structure partenaire de la liste', () => {
    expect(
      libelleCourtDuTypeDeStructure({
        _tag: 'Liste',
        valeur: TypeDeStructurePartenaire('Commune'),
      }),
    ).toBe('Commune')
  })

  it('reprend la précision d’une structure partenaire d’un autre type', () => {
    expect(
      libelleCourtDuTypeDeStructure({
        _tag: 'Autre',
        precision: Precision('Collectif citoyen'),
      }),
    ).toBe('Collectif citoyen')
  })
})
