import { describe, expect, it } from 'vitest'
import {
  type AccompagnementIndividuel,
  ActiviteId,
  AdresseDuLieu,
  type AffichageDeLActivite,
  BeneficiaireId,
  Commune,
  DateDActivite,
  DureeEnMinutes,
  EmployeuseId,
  LieuActiviteId,
  Materiel,
  MediateurId,
  NomDeStructure,
  NomDeTag,
  Notes,
  PrecisionDeDemarche,
  RdvId,
  TagId,
  ThematiqueAdministrative,
  ThematiqueDeMediation,
} from '../../../domain'
import { formulaireCommunDeMediation } from './formulaire-de-mediation.presenter'

const instant = new Date('2026-11-10T09:00:00.000Z')

const LIEU = LieuActiviteId('d0000000-0000-4000-8000-000000000001')

const lyon = Commune({ nom: 'Lyon', codePostal: '69001', codeInsee: '69123' })

const activite: AccompagnementIndividuel = {
  _tag: 'Individuel',
  id: ActiviteId('b0000000-0000-4000-8000-000000000001'),
  mediateurId: MediateurId('c0000000-0000-4000-8000-000000000001'),
  date: DateDActivite('2026-11-10'),
  duree: DureeEnMinutes(45),
  lieu: { _tag: 'LieuActivite', lieuActiviteId: LIEU },
  thematiques: { mediation: [ThematiqueDeMediation('Email')], demarche: null },
  equipement: { _tag: 'NonRenseigne' },
  tags: [],
  notes: null,
  origine: { _tag: 'Saisie' },
  employeuse: EmployeuseId(1),
  conseillerNumerique: false,
  creation: instant,
  modification: instant,
  beneficiaire: {
    _tag: 'Suivi',
    id: BeneficiaireId('e0000000-0000-4000-8000-000000000001'),
  },
  autonomie: null,
  orientation: { _tag: 'NonRenseignee' },
}

const affichage: AffichageDeLActivite = {
  lieu: {
    id: LIEU,
    nom: NomDeStructure('Médiathèque'),
    adresse: AdresseDuLieu('1 rue de la Paix'),
    localite: null,
  },
  suivis: [],
  tags: [],
  rendezVous: null,
}

describe('formulaire commun d’une activité de médiation', () => {
  it('reprend une activité saisie dans un lieu d’activité', () => {
    expect(formulaireCommunDeMediation(activite, affichage)).toEqual({
      id: activite.id,
      mediateurId: activite.mediateurId,
      date: '2026-11-10',
      duree: {
        duree: '45',
        dureePersonnaliseeHeures: undefined,
        dureePersonnaliseeMinutes: undefined,
      },
      typeLieu: 'LieuActivite',
      structure: { id: LIEU, nom: 'Médiathèque', adresse: '1 rue de la Paix' },
      lieuCommuneData: undefined,
      thematiques: ['Email'],
      precisionsDemarche: undefined,
      materiel: [],
      notes: undefined,
      rdvServicePublicId: undefined,
      tags: [],
    })
  })

  it('omet l’adresse inconnue du lieu d’activité', () => {
    expect(
      formulaireCommunDeMediation(activite, {
        ...affichage,
        lieu: {
          id: LIEU,
          nom: NomDeStructure('Médiathèque'),
          adresse: null,
          localite: null,
        },
      }).structure,
    ).toEqual({ id: LIEU, nom: 'Médiathèque' })
  })

  it('ne choisit aucune structure pour un lieu d’activité disparu', () => {
    expect(
      formulaireCommunDeMediation(activite, { ...affichage, lieu: null })
        .structure,
    ).toBeUndefined()
  })

  it('reprend la commune d’un accompagnement à domicile', () => {
    expect(
      formulaireCommunDeMediation(
        { ...activite, lieu: { _tag: 'Domicile', commune: lyon } },
        affichage,
      ).lieuCommuneData?.label,
    ).toBe('Lyon · 69001')
  })

  it('ne reprend aucune commune d’un accompagnement à distance', () => {
    expect(
      formulaireCommunDeMediation(
        {
          ...activite,
          lieu: { _tag: 'ADistance', communeDeRattachement: lyon },
        },
        affichage,
      ),
    ).toMatchObject({ structure: undefined, lieuCommuneData: undefined })
  })

  it('ajoute l’aide aux démarches devant les thématiques administratives', () => {
    expect(
      formulaireCommunDeMediation(
        {
          ...activite,
          thematiques: {
            mediation: [ThematiqueDeMediation('Email')],
            demarche: {
              thematiques: [ThematiqueAdministrative('Logement')],
              precision: PrecisionDeDemarche('Demande d’APL'),
            },
          },
        },
        affichage,
      ),
    ).toMatchObject({
      thematiques: ['Email', 'AideAuxDemarchesAdministratives', 'Logement'],
      precisionsDemarche: 'Demande d’APL',
    })
  })

  it('coche « pas de matériel » pour une absence de matériel', () => {
    expect(
      formulaireCommunDeMediation(
        { ...activite, equipement: { _tag: 'AucunMateriel' } },
        affichage,
      ).materiel,
    ).toEqual(['Aucun'])
  })

  it('reprend les matériels utilisés', () => {
    expect(
      formulaireCommunDeMediation(
        {
          ...activite,
          equipement: {
            _tag: 'Materiels',
            materiels: [Materiel('Ordinateur'), Materiel('Tablette')],
          },
        },
        affichage,
      ).materiel,
    ).toEqual(['Ordinateur', 'Tablette'])
  })

  it('reprend les notes, le rendez-vous et les tags', () => {
    expect(
      formulaireCommunDeMediation(
        {
          ...activite,
          notes: Notes('<p>Bien</p>'),
          origine: { _tag: 'RendezVous', rdvId: RdvId(42) },
        },
        {
          ...affichage,
          tags: [
            {
              id: TagId('f0000000-0000-4000-8000-000000000001'),
              nom: NomDeTag('Été'),
            },
          ],
        },
      ),
    ).toMatchObject({
      notes: '<p>Bien</p>',
      rdvServicePublicId: 42,
      tags: [{ id: 'f0000000-0000-4000-8000-000000000001', nom: 'Été' }],
    })
  })
})
