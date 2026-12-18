import { describe, expect, it } from 'vitest'
import { DateDActivite } from '../date-d-activite'
import { DureeEnMinutes } from '../duree-en-minutes'
import { Effectif } from '../effectif'
import { ActiviteDeCoordinationId } from '../identifiants/activite-de-coordination-id'
import { CoordinateurId } from '../identifiants/coordinateur-id'
import { NomDeStructure } from '../nom-de-structure'
import {
  type ActiviteDeCoordination,
  intervenantsDe,
  partenairesDe,
  participantsDe,
} from './activite-de-coordination'
import { NatureDePartenariat } from './nature-de-partenariat'
import { Organisateur } from './organisateur'
import { ThematiqueDAnimation } from './thematique-d-animation'
import { TypeDAnimation } from './type-d-animation'
import { TypeDEvenement } from './type-d-evenement'
import { TypeDeStructurePartenaire } from './type-de-structure-partenaire'

const commun = {
  id: ActiviteDeCoordinationId('0e7c3a52-4d1b-4f6a-8e9d-2c3b4a5d6e7f'),
  date: DateDActivite('2026-06-01'),
  coordinateurId: CoordinateurId('9e7c3a52-4d1b-4f6a-8e9d-2c3b4a5d6e7f'),
  tags: [],
  notes: null,
  creation: new Date('2026-06-01T10:00:00Z'),
  modification: new Date('2026-06-01T10:00:00Z'),
}

const animation: ActiviteDeCoordination = {
  ...commun,
  _tag: 'Animation',
  duree: DureeEnMinutes(60),
  typeDAnimation: { _tag: 'Liste', valeur: TypeDAnimation('Webinaire') },
  thematiques: { valeurs: [ThematiqueDAnimation('Reseau')], autre: null },
  initiative: null,
  intervenants: {
    mediateurs: Effectif(3),
    structures: Effectif(0),
    autresActeurs: Effectif(2),
  },
}

const partenariat: ActiviteDeCoordination = {
  ...commun,
  _tag: 'Partenariat',
  nom: null,
  natures: { valeurs: [NatureDePartenariat('RDVElu')], autre: null },
  structuresPartenaires: [
    {
      nom: NomDeStructure('Mairie'),
      type: { _tag: 'Liste', valeur: TypeDeStructurePartenaire('Commune') },
    },
    {
      nom: NomDeStructure('Hub'),
      type: { _tag: 'Liste', valeur: TypeDeStructurePartenaire('Hub') },
    },
  ],
  echelon: null,
}

describe('activité de coordination', () => {
  it("compte les intervenants d'une animation comme ses participants", () => {
    expect(participantsDe(animation)).toBe(5)
  })

  it("compte les participants déclarés d'un évènement", () => {
    expect(
      participantsDe({
        ...commun,
        _tag: 'Evenement',
        nom: null,
        typeDEvenement: { _tag: 'Liste', valeur: TypeDEvenement('NecLocal') },
        organisateurs: { valeurs: [Organisateur('Commune')], autre: null },
        echelon: null,
        participants: Effectif(40),
      }),
    ).toBe(40)
  })

  it("compte les structures partenaires d'un partenariat", () => {
    expect(partenairesDe(partenariat)).toBe(2)
  })

  it("ne compte aucune structure partenaire hors d'un partenariat", () => {
    expect(partenairesDe(animation)).toBe(0)
  })

  it('ne compte aucun participant dans un partenariat', () => {
    expect(participantsDe(partenariat)).toBe(0)
  })

  it('admet une animation avec un médiateur et une structure', () => {
    expect(
      intervenantsDe({
        mediateurs: Effectif(1),
        structures: Effectif(1),
        autresActeurs: Effectif(0),
      }).success,
    ).toBe(true)
  })

  it('admet une animation avec une structure et un autre acteur', () => {
    expect(
      intervenantsDe({
        mediateurs: Effectif(0),
        structures: Effectif(1),
        autresActeurs: Effectif(1),
      }).success,
    ).toBe(true)
  })
})
