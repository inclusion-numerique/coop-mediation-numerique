import { describe, expect, it } from 'vitest'
import { CodeDepartement } from '@/libraries/insee'
import {
  type Acteur,
  CoordinateurId,
  MediateurId,
  NomDuCoordinateur,
  type Role,
  role,
} from '../../../../domain'
import {
  cleDeLaVisibilite,
  visibilitesProposees,
} from './visibilites.presenter'

const premiere = CoordinateurId('00000000-0000-4000-8000-000000000001')
const seconde = CoordinateurId('00000000-0000-4000-8000-000000000002')

const mediateur = MediateurId('00000000-0000-4000-8000-000000000003')

const acteur = ({
  roleDeLActeur = role(mediateur, null),
  equipes = [],
}: {
  roleDeLActeur?: Role
  equipes?: Acteur['equipes']
}): Acteur => ({
  ...roleDeLActeur,
  equipes,
  departement: CodeDepartement('69'),
})

describe('visibilitesProposees', () => {
  it('propose seulement le tag personnel à un médiateur sans équipe', () => {
    expect(visibilitesProposees(acteur({}))).toEqual([{ _tag: 'Personnel' }])
  })

  it('numérote les équipes quand le médiateur en a plusieurs', () => {
    expect(
      visibilitesProposees(
        acteur({
          equipes: [
            {
              coordinateurId: premiere,
              coordonneePar: NomDuCoordinateur('Ada'),
            },
            {
              coordinateurId: seconde,
              coordonneePar: NomDuCoordinateur('Bob'),
            },
          ],
        }),
      ),
    ).toEqual([
      { _tag: 'Personnel' },
      {
        _tag: 'Equipe',
        coordinateurId: premiere,
        numero: 1,
        coordonneePar: 'Ada',
      },
      {
        _tag: 'Equipe',
        coordinateurId: seconde,
        numero: 2,
        coordonneePar: 'Bob',
      },
    ])
  })

  it('propose le tag départemental au coordinateur qui a un département', () => {
    expect(
      visibilitesProposees(
        acteur({
          roleDeLActeur: role(null, premiere),
          equipes: [
            {
              coordinateurId: premiere,
              coordonneePar: NomDuCoordinateur('Ada'),
            },
          ],
        }),
      ),
    ).toEqual([
      { _tag: 'Personnel' },
      {
        _tag: 'Equipe',
        coordinateurId: premiere,
        numero: null,
        coordonneePar: 'Ada',
      },
      { _tag: 'Departemental' },
    ])
  })

  it('ne propose pas le tag départemental au coordinateur sans département', () => {
    expect(
      visibilitesProposees({
        ...role(null, premiere),
        equipes: [],
        departement: null,
      }),
    ).toEqual([{ _tag: 'Personnel' }])
  })
})

describe('cleDeLaVisibilite', () => {
  it('identifie une visibilité d’équipe par son coordinateur', () => {
    expect(
      cleDeLaVisibilite({ _tag: 'Equipe', coordinateurId: premiere }),
    ).toBe(`Equipe:${premiere}`)
  })

  it('identifie une autre visibilité par son type', () => {
    expect(cleDeLaVisibilite({ _tag: 'Departemental' })).toBe('Departemental')
  })
})
