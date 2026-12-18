import { describe, expect, it } from 'vitest'
import { CodeDepartement, CodeInsee } from '@/libraries/insee'
import { BeneficiaireId, LieuActiviteId } from '../../../../domain'
import { NomDeFiltre } from '../../domain'
import {
  beneficiairesDepuisLesOptions,
  communesEtDepartementsDepuisLesOptions,
  lieuxDepuisLesOptions,
} from './noms-depuis-les-options.transfer'

describe('noms des filtres lus dans les options des fournisseurs', () => {
  it('nomme les lieux et écarte une option illisible', () => {
    expect(
      lieuxDepuisLesOptions([
        { label: 'Médiathèque', value: 'd0000000-0000-4000-8000-000000000001' },
        { label: 'Illisible', value: 'pas-un-identifiant' },
      ]),
    ).toEqual([
      {
        id: LieuActiviteId('d0000000-0000-4000-8000-000000000001'),
        nom: NomDeFiltre('Médiathèque'),
      },
    ])
  })

  it('nomme les communes et les départements', () => {
    expect(
      communesEtDepartementsDepuisLesOptions({
        communesOptions: [{ label: 'Lyon', value: '69123' }],
        departementsOptions: [{ label: 'Rhône', value: '69' }],
      }),
    ).toEqual({
      communes: [{ codeInsee: CodeInsee('69123'), nom: NomDeFiltre('Lyon') }],
      departements: [
        { code: CodeDepartement('69'), nom: NomDeFiltre('Rhône') },
      ],
    })
  })

  it('nomme les bénéficiaires et écarte la ligne sans bénéficiaire', () => {
    expect(
      beneficiairesDepuisLesOptions([
        {
          label: 'Paul Durand',
          value: { id: 'b0000000-0000-4000-8000-000000000001' },
        },
        { label: 'Préciser la recherche', value: null },
      ]),
    ).toEqual([
      {
        id: BeneficiaireId('b0000000-0000-4000-8000-000000000001'),
        nom: NomDeFiltre('Paul Durand'),
      },
    ])
  })

  it('écarte un lieu sans nom', () => {
    expect(
      lieuxDepuisLesOptions([
        { label: '', value: 'd0000000-0000-4000-8000-000000000001' },
      ]),
    ).toEqual([])
  })

  it.each([
    ['une commune sans nom', [{ label: '', value: '69123' }], []],
    ['une commune au code illisible', [{ label: 'Lyon', value: '6' }], []],
  ])('écarte %s', (_, communesOptions, departementsOptions) => {
    expect(
      communesEtDepartementsDepuisLesOptions({
        communesOptions,
        departementsOptions,
      }),
    ).toEqual({ communes: [], departements: [] })
  })

  it.each([
    ['un département sans nom', [{ label: '', value: '69' }]],
    ['un département au code illisible', [{ label: 'Rhône', value: '6' }]],
  ])('écarte %s', (_, departementsOptions) => {
    expect(
      communesEtDepartementsDepuisLesOptions({
        communesOptions: [],
        departementsOptions,
      }),
    ).toEqual({ communes: [], departements: [] })
  })

  it.each([
    [
      'un bénéficiaire sans nom',
      { label: '', value: { id: 'b0000000-0000-4000-8000-000000000001' } },
    ],
    ['un bénéficiaire sans identifiant', { label: 'Paul', value: {} }],
    ['un identifiant nul', { label: 'Paul', value: { id: null } }],
    ['un identifiant illisible', { label: 'Paul', value: { id: 'x' } }],
  ])('écarte %s', (_, option) => {
    expect(beneficiairesDepuisLesOptions([option])).toEqual([])
  })
})
