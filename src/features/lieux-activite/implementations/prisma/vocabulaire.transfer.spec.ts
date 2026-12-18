import { Service } from '@gouvfr-anct/lieux-de-mediation-numerique'
import { describe, expect, it } from 'vitest'
import {
  dispositifProgrammeNational,
  formationLabel,
  fraisACharge,
  itinerance,
  modaliteAcces,
  modaliteAccompagnement,
  priseEnChargeSpecifique,
  publicSpecifiquementAdresse,
  service,
  traduites,
} from './vocabulaire.transfer'

type Pont<Coop extends string, Standard extends string> = {
  readonly table: Record<Coop, Standard>
  versCoop: (valeur: Standard) => Coop | null
}

const exerceLaCorrespondance = <Coop extends string, Standard extends string>(
  pont: Pont<Coop, Standard>,
) => {
  it('revient au nom stocké de départ, pour chacun', () => {
    const perdus = Object.entries<Standard>(pont.table).filter(
      ([stocke, standard]) => pont.versCoop(standard) !== stocke,
    )

    expect(perdus).toEqual([])
  })
}

describe('pont de vocabulaire', () => {
  describe('service', () => exerceLaCorrespondance(service))

  describe('frais à charge', () => exerceLaCorrespondance(fraisACharge))

  describe('itinérance', () => exerceLaCorrespondance(itinerance))

  describe('modalité d’accès', () => exerceLaCorrespondance(modaliteAcces))

  describe('modalité d’accompagnement', () =>
    exerceLaCorrespondance(modaliteAccompagnement))

  describe('public spécifiquement adressé', () =>
    exerceLaCorrespondance(publicSpecifiquementAdresse))

  describe('prise en charge spécifique', () =>
    exerceLaCorrespondance(priseEnChargeSpecifique))

  describe('formation et label', () => exerceLaCorrespondance(formationLabel))

  describe('dispositif ou programme national', () =>
    exerceLaCorrespondance(dispositifProgrammeNational))
})

describe('traduction d’une liste de valeurs', () => {
  it('traduit chaque valeur du standard vers son nom stocké', () => {
    expect(
      traduites([Service.AideAuxDemarchesAdministratives], service.versCoop),
    ).toEqual(['AideAuxDemarchesAdministratives'])
  })

  it('écarte une valeur sans correspondance', () => {
    const connues = new Map([['BIB', 'Bibliothèque']])

    expect(
      traduites(['BIB', 'INCONNUE'], (valeur) => connues.get(valeur) ?? null),
    ).toEqual(['Bibliothèque'])
  })
})
