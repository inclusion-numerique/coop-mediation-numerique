import { describe, expect, it } from 'vitest'
import type { CraIndividuelData } from '../forms/cra-individuel.validation'
import { saisieDeLAccompagnementIndividuel } from './saisie-du-formulaire.presenter'

const lyon = {
  id: '69123',
  label: 'Lyon · 69001',
  commune: 'Lyon',
  codePostal: '69001',
  codeInsee: '69123',
}

const formulaire: CraIndividuelData = {
  id: 'b0000000-0000-4000-8000-000000000001',
  mediateurId: 'c0000000-0000-4000-8000-000000000001',
  rdvServicePublicId: 42,
  date: '2026-06-01',
  duree: {
    duree: 'personnaliser',
    dureePersonnaliseeHeures: 1,
    dureePersonnaliseeMinutes: 30,
  },
  typeLieu: 'Domicile',
  structure: null,
  lieuCommuneData: lyon,
  thematiques: ['Email', 'AideAuxDemarchesAdministratives', 'Logement'],
  tags: [{ id: 'f0000000-0000-4000-8000-000000000001' }],
  precisionsDemarche: 'Demande d’APL',
  materiel: ['Ordinateur'],
  notes: '<p>Bien</p>',
  beneficiaire: {
    id: 'e0000000-0000-4000-8000-000000000001',
    dejaAccompagne: true,
    genre: 'Feminin',
    trancheAge: 'SoixanteDixPlus',
    statutSocial: 'Retraite',
    communeResidence: lyon,
  },
  autonomie: 'PartiellementAutonome',
  orienteVersStructure: 'yes',
  structureDeRedirection: 'Administration',
}

const commune = { nom: 'Lyon', codePostal: '69001', codeInsee: '69123' }

describe('saisie d’un accompagnement individuel depuis le formulaire', () => {
  it('traduit un formulaire complet', () => {
    expect(saisieDeLAccompagnementIndividuel(formulaire)).toEqual({
      id: formulaire.id,
      date: '2026-06-01',
      duree: 90,
      typeLieu: 'Domicile',
      lieuActiviteId: undefined,
      lieuCommune: commune,
      thematiques: ['Email', 'AideAuxDemarchesAdministratives', 'Logement'],
      precisionsDemarche: 'Demande d’APL',
      materiel: ['Ordinateur'],
      tags: ['f0000000-0000-4000-8000-000000000001'],
      notes: '<p>Bien</p>',
      rdvId: 42,
      beneficiaire: {
        id: 'e0000000-0000-4000-8000-000000000001',
        dejaAccompagne: true,
        genre: 'Feminin',
        trancheAge: 'SoixanteDixPlus',
        statutSocial: 'Retraite',
        communeResidence: commune,
      },
      autonomie: 'PartiellementAutonome',
      orienteVersStructure: true,
      structureDeRedirection: 'Administration',
    })
  })

  it('reprend le lieu d’activité choisi', () => {
    expect(
      saisieDeLAccompagnementIndividuel({
        ...formulaire,
        typeLieu: 'LieuActivite',
        structure: {
          id: 'd0000000-0000-4000-8000-000000000001',
          nom: 'Médiathèque',
          adresse: '',
        },
        lieuCommuneData: null,
      }),
    ).toMatchObject({
      lieuActiviteId: 'd0000000-0000-4000-8000-000000000001',
      lieuCommune: null,
    })
  })

  it('efface la démarche sans aide aux démarches', () => {
    expect(
      saisieDeLAccompagnementIndividuel({
        ...formulaire,
        thematiques: ['Email', 'Logement'],
      }),
    ).toMatchObject({ thematiques: ['Email'], precisionsDemarche: null })
  })

  it('traduit une personne non orientée', () => {
    expect(
      saisieDeLAccompagnementIndividuel({
        ...formulaire,
        orienteVersStructure: 'no',
      }).orienteVersStructure,
    ).toBe(false)
  })

  it('laisse l’orientation non renseignée', () => {
    expect(
      saisieDeLAccompagnementIndividuel({
        ...formulaire,
        orienteVersStructure: null,
      }).orienteVersStructure,
    ).toBeNull()
  })

  it('laisse le bénéficiaire non renseigné', () => {
    expect(
      saisieDeLAccompagnementIndividuel({ ...formulaire, beneficiaire: null })
        .beneficiaire,
    ).toBeNull()
  })

  it('laisse la commune de résidence non renseignée', () => {
    expect(
      saisieDeLAccompagnementIndividuel({
        ...formulaire,
        beneficiaire: { ...formulaire.beneficiaire, communeResidence: null },
      }).beneficiaire?.communeResidence,
    ).toBeNull()
  })
})
