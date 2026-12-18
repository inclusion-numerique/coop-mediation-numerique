import { describe, expect, it } from 'vitest'
import type { SituationApresRupture } from '../../domain/rupture/confirmation-attendue'
import { etatDuContrat } from '../../domain/rupture/rupture-sans-contrat'
import { employeuseToDomain } from './employeuse.transfer'
import { type SituationApresRupturePayload } from './situation-apres-rupture.select'
import { situationApresRuptureToDomain } from './situation-apres-rupture.transfer'

type Personne = NonNullable<SituationApresRupturePayload['personneMain']>
type EmployeuseRow = NonNullable<
  Personne['employeuseActuelle']
>['structureAdministrative']

const structure: EmployeuseRow = {
  id: 42,
  createdAt: null,
  updatedAt: null,
  deletedAt: null,
  denominationSirene: 'ASSOCIATION DES TESTS',
  denominationAntenne: null,
  siret: '12345678901234',
  rna: null,
  contact: null,
  adresse: null,
}

const confirmeeLe = new Date('2026-11-20T10:00:00.000Z')

describe('situationApresRuptureToDomain', () => {
  it.each<{
    cas: string
    ligne: SituationApresRupturePayload
    situation: SituationApresRupture | null
  }>([
    {
      cas: 'ne lit aucune situation pour un compte sans médiateur',
      ligne: { mediateur: null, personneMain: null },
      situation: null,
    },
    {
      cas: 'lit une situation vide pour un médiateur sans personne main',
      ligne: { mediateur: { employeuseConfirmeeLe: null }, personneMain: null },
      situation: {
        employeuseConfirmeeLe: null,
        contrats: [],
        employeuseActuelle: null,
      },
    },
    {
      cas: 'lit les contrats en cours et rompus, la confirmation et la structure actuelle',
      ligne: {
        mediateur: { employeuseConfirmeeLe: confirmeeLe },
        personneMain: {
          contrats: [
            { dateDebut: null, dateRupture: null },
            {
              dateDebut: new Date('2024-01-01'),
              dateRupture: new Date('2026-10-31'),
            },
          ],
          employeuseActuelle: { structureAdministrative: structure },
        },
      },
      situation: {
        employeuseConfirmeeLe: confirmeeLe,
        contrats: [
          { debut: null, etat: etatDuContrat(null) },
          {
            debut: new Date('2024-01-01'),
            etat: etatDuContrat(new Date('2026-10-31')),
          },
        ],
        employeuseActuelle: employeuseToDomain(structure),
      },
    },
  ])('$cas', ({ ligne, situation }) => {
    expect(situationApresRuptureToDomain(ligne)).toEqual(situation)
  })
})
