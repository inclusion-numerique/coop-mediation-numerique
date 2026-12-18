import { describe, expect, it } from 'vitest'
import {
  AUCUN_FILTRE,
  CoordinateurId,
  EmployeuseIdDuFiltre,
  NomAffiche,
} from '@/features/utilisateurs/domain'
import { CodeDepartement } from '@/libraries/insee'
import type { CoordinateurAChoisir } from '../../domain'
import { optionDuCoordinateur } from './coordinateur-a-choisir.presenter'
import {
  optionDuDepartement,
  optionsDesFiltres,
  type SourcesDesOptions,
} from './options-des-filtres.presenter'

const COMMUNES = [{ value: '69123', label: 'Lyon' }]

const LIEUX = [
  { value: '8a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d', label: 'Tiers-lieu' },
]

const COORDINATEUR: CoordinateurAChoisir = {
  id: CoordinateurId('0d1a1e7e-1f2b-4c3d-8e4f-5a6b7c8d9e0f'),
  nomAffiche: NomAffiche('Jeanne Martin'),
}

const NOMS_DES_EMPLOYEUSES = new Map([[12, 'Médiathèque']])

const sources: SourcesDesOptions = {
  communes: async () => COMMUNES,
  lieux: async () => LIEUX,
  nomDeLEmployeuse: async (id) => NOMS_DES_EMPLOYEUSES.get(id) ?? null,
  coordinateurs: async () => [COORDINATEUR],
  optionDuCoordinateur,
}

const FILTRES = {
  ...AUCUN_FILTRE,
  employeuses: [EmployeuseIdDuFiltre(12), EmployeuseIdDuFiltre(34)],
  departements: [CodeDepartement('69'), CodeDepartement('2A')],
}

describe('options des filtres choisis', () => {
  it('reprend les communes et les lieux de leurs sources', async () => {
    const options = await optionsDesFiltres(FILTRES, sources)

    expect([options.communes, options.lieux]).toEqual([COMMUNES, LIEUX])
  })

  it('nomme les employeuses connues et écarte les autres', async () => {
    expect((await optionsDesFiltres(FILTRES, sources)).employeuses).toEqual([
      { value: '12', label: 'Médiathèque' },
    ])
  })

  it('présente les coordinateurs choisis', async () => {
    expect((await optionsDesFiltres(FILTRES, sources)).coordinateurs).toEqual([
      { value: '0d1a1e7e-1f2b-4c3d-8e4f-5a6b7c8d9e0f', label: 'Jeanne Martin' },
    ])
  })

  it('nomme les départements par leur code et leur nom', async () => {
    expect((await optionsDesFiltres(FILTRES, sources)).departements).toEqual([
      { value: '69', label: '69 · Rhône' },
      { value: '2A', label: '2A · Corse-du-Sud' },
    ])
  })

  it('écarte un département inconnu du référentiel', async () => {
    expect(
      (
        await optionsDesFiltres(
          { ...AUCUN_FILTRE, departements: [CodeDepartement('99')] },
          sources,
        )
      ).departements,
    ).toEqual([])
  })
})

describe('option d’un département', () => {
  it('précède le nom du département de son code', () => {
    expect(optionDuDepartement({ code: '75', nom: 'Paris' })).toEqual({
      value: '75',
      label: '75 · Paris',
    })
  })
})
