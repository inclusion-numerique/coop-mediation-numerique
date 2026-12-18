import { describe, expect, it } from 'vitest'
import {
  type Acteur,
  CoordinateurId,
  Effectif,
  MediateurId,
  NomDuCoordinateur,
  NomDuTag,
  role,
  TagId,
} from '../../../../domain'
import { destinationsAffichees } from './destinations.presenter'

const premiere = CoordinateurId('00000000-0000-4000-8000-000000000001')
const seconde = CoordinateurId('00000000-0000-4000-8000-000000000002')

const acteur: Acteur = {
  ...role(MediateurId('00000000-0000-4000-8000-000000000003'), null),
  equipes: [
    { coordinateurId: premiere, coordonneePar: NomDuCoordinateur('Ada') },
    { coordinateurId: seconde, coordonneePar: NomDuCoordinateur('Bob') },
  ],
  departement: null,
}

describe('destinations affichées', () => {
  it('montre chaque destination avec son équipe et ses accompagnements', () => {
    expect(
      destinationsAffichees(acteur, [
        {
          tag: {
            id: TagId('00000000-0000-4000-8000-000000000004'),
            nom: NomDuTag('Parentalité'),
            description: null,
            portee: { _tag: 'Equipe', coordinateurId: seconde },
          },
          utilisations: Effectif(7),
        },
      ]),
    ).toEqual([
      {
        tag: {
          id: '00000000-0000-4000-8000-000000000004',
          nom: 'Parentalité',
          description: null,
          portee: 'Equipe',
          equipe: { numero: 2, coordonneePar: 'Bob' },
          badge: {
            libelle: 'Tag d’équipe 2',
            classe: 'fr-badge--brown-caramel',
            precision: 'Équipe 2 - Coordonnée par Bob',
          },
        },
        accompagnements: 7,
      },
    ])
  })
})
