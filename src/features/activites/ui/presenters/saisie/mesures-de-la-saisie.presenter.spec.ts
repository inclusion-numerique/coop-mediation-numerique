import { describe, expect, it } from 'vitest'
import {
  beneficiaireDeLaSaisie,
  mesureDAbandon,
  mesureDOuverture,
  mesuresDeLEnregistrement,
  origineDeLaSaisie,
} from './mesures-de-la-saisie.presenter'

describe('mesures de la saisie d’une activité', () => {
  it.each<[string, Parameters<typeof origineDeLaSaisie>[0], string]>([
    ['une saisie nouvelle est manuelle', {}, 'manual'],
    [
      'une saisie sans rendez-vous est manuelle',
      { id: null, rdvServicePublicId: null },
      'manual',
    ],
    [
      'une saisie reprise d’un rendez-vous vient de RDV Service Public',
      { rdvServicePublicId: 42 },
      'rdvsp',
    ],
    [
      'une activité existante est modifiée, même liée à un rendez-vous',
      { id: '6610e651-a4cd-4297-8c7f-138284c4ee3c', rdvServicePublicId: 42 },
      'edit',
    ],
  ])('%s', (_, saisie, attendue) => {
    expect(origineDeLaSaisie(saisie)).toBe(attendue)
  })

  it.each<[string, Parameters<typeof beneficiaireDeLaSaisie>[0], string]>([
    [
      'un bénéficiaire choisi est suivi',
      { id: '6610e651-a4cd-4297-8c7f-138284c4ee3c' },
      'followed',
    ],
    ['un bénéficiaire sans fiche est anonyme', { id: null }, 'anonymous'],
    ['une saisie sans bénéficiaire est anonyme', null, 'anonymous'],
  ])('%s', (_, beneficiaire, attendu) => {
    expect(beneficiaireDeLaSaisie(beneficiaire)).toBe(attendu)
  })

  it('mesure l’ouverture par type', () => {
    expect(mesureDOuverture('coordination')).toStrictEqual({
      categorie: 'Activity',
      action: 'entry_opened',
      nom: 'coordination',
    })
  })

  it('mesure l’abandon par type, avec sa durée', () => {
    expect(mesureDAbandon({ type: 'collective', duree: 12 })).toStrictEqual({
      categorie: 'Activity',
      action: 'entry_abandoned',
      nom: 'collective',
      valeur: 12,
    })
  })

  it('mesure l’enregistrement, son origine, le bénéficiaire, les notes et les tags', () => {
    expect(
      mesuresDeLEnregistrement({
        type: 'individual',
        origine: 'rdvsp',
        duree: 95,
        beneficiaire: 'followed',
        notes: '<p>Suite au rendez-vous</p>',
        tags: [{ id: 'a' }, { id: 'b' }],
      }),
    ).toStrictEqual([
      {
        categorie: 'Activity',
        action: 'entry_saved',
        nom: 'individual',
        valeur: 95,
      },
      { categorie: 'Activity', action: 'entry_origin', nom: 'rdvsp' },
      { categorie: 'Activity', action: 'entry_beneficiary', nom: 'followed' },
      { categorie: 'Activity', action: 'entry_notes', nom: 'filled' },
      { categorie: 'Activity', action: 'entry_tags', nom: 'filled', valeur: 2 },
    ])
  })

  it('ne mesure pas de bénéficiaire hors d’un accompagnement individuel', () => {
    expect(
      mesuresDeLEnregistrement({
        type: 'coordination',
        origine: 'manual',
        duree: 30,
        notes: null,
        tags: [],
      }),
    ).toStrictEqual([
      {
        categorie: 'Activity',
        action: 'entry_saved',
        nom: 'coordination',
        valeur: 30,
      },
      { categorie: 'Activity', action: 'entry_origin', nom: 'manual' },
      { categorie: 'Activity', action: 'entry_notes', nom: 'empty' },
      { categorie: 'Activity', action: 'entry_tags', nom: 'empty', valeur: 0 },
    ])
  })

  it.each<[string, string | null | undefined]>([
    ['absentes', undefined],
    ['vides', ''],
    ['faites d’un paragraphe vide', '<p></p>'],
    ['faites d’espaces', '<p>  </p>'],
  ])('compte comme vides des notes %s', (_, notes) => {
    expect(
      mesuresDeLEnregistrement({
        type: 'collective',
        origine: 'manual',
        duree: 1,
        notes,
        tags: [],
      }),
    ).toContainEqual({
      categorie: 'Activity',
      action: 'entry_notes',
      nom: 'empty',
    })
  })
})
