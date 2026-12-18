import { describe, expect, it } from 'vitest'
import { CodeDepartement, CodeInsee } from '@/libraries/insee'
import {
  BeneficiaireId,
  CRITERES_VIDES,
  type CriteresDesActivites,
  EmployeuseId,
  FiltreDeDemarche,
  FiltreDeDispositif,
  FiltreDOrigine,
  Jour,
  LieuActiviteId,
  MediateurId,
  SourceDeLActivite,
  StatutDeRendezVous,
  TagId,
  ThematiqueRecherchee,
  TypeDActivite,
} from '../../domain'
import {
  criteresDesFiltres,
  criteresDesStatistiquesDesFiltres,
  periodeOrdonnee,
} from './activites.filtre'
import { filtresDeToutesLesActivites } from './toutes-les-activites.filtre'

const LIEU = 'd0000000-0000-4000-8000-000000000001'
const MEDIATEUR = 'c0000000-0000-4000-8000-000000000001'
const BENEFICIAIRE = 'e0000000-0000-4000-8000-000000000001'
const TAG = 'f0000000-0000-4000-8000-000000000001'

const criteresDeLAdresse = (
  parametres: Record<string, string>,
): CriteresDesActivites =>
  criteresDesFiltres(filtresDeToutesLesActivites.charger(parametres))

describe('critères des filtres des activités', () => {
  it('écartent une valeur injectée dans l’URL', () => {
    expect(criteresDeLAdresse({ lieux: "x') OR 1=1 --" })).toEqual(
      CRITERES_VIDES,
    )
  })

  it.each<[string, Record<string, string>, Partial<CriteresDesActivites>]>([
    [
      'les types d’accompagnement',
      { types: 'individuel,collectif' },
      { types: [TypeDActivite('Individuel'), TypeDActivite('Collectif')] },
    ],
    [
      'les statuts de rendez-vous',
      { rdvs: 'unknown,past,seen,revoked,excused,noshow' },
      {
        statutsDeRendezVous: [
          StatutDeRendezVous('AVenir'),
          StatutDeRendezVous('Passe'),
          StatutDeRendezVous('Honore'),
          StatutDeRendezVous('Annule'),
          StatutDeRendezVous('AnnuleParLeBeneficiaire'),
          StatutDeRendezVous('Absent'),
        ],
      },
    ],
    [
      'les thématiques de médiation puis administratives',
      {
        thematiqueNonAdministratives: 'Email',
        thematiqueAdministratives: 'Logement',
      },
      {
        thematiques: [
          ThematiqueRecherchee('Email'),
          ThematiqueRecherchee('Logement'),
        ],
      },
    ],
    [
      'la source importée de la V1',
      { source: 'v1' },
      { source: SourceDeLActivite('ImportV1') },
    ],
    [
      'la source de la Coop',
      { source: 'v2' },
      { source: SourceDeLActivite('Coop') },
    ],
    ['les lieux', { lieux: LIEU }, { lieux: [LieuActiviteId(LIEU)] }],
    ['les communes', { communes: '69123' }, { communes: [CodeInsee('69123')] }],
    [
      'les départements',
      { departements: '2A' },
      { departements: [CodeDepartement('2A')] },
    ],
    ['les tags', { tags: TAG }, { tags: [TagId(TAG)] }],
    [
      'les structures employeuses',
      { structuresEmployeuses: '17' },
      { employeuses: [EmployeuseId(17)] },
    ],
    [
      'les médiateurs',
      { mediateurs: MEDIATEUR },
      { mediateurs: [MediateurId(MEDIATEUR)] },
    ],
    [
      'les conseillers numériques',
      { conseiller_numerique: '1' },
      { dispositif: FiltreDeDispositif('ConseillersNumeriques') },
    ],
    [
      'les médiateurs hors dispositif',
      { conseiller_numerique: '0' },
      { dispositif: FiltreDeDispositif('HorsDispositif') },
    ],
    [
      'les activités issues d’un rendez-vous',
      { rdv: '1' },
      { origine: FiltreDOrigine('RendezVous') },
    ],
    [
      'les activités hors rendez-vous',
      { rdv: '0' },
      { origine: FiltreDOrigine('HorsRendezVous') },
    ],
    [
      'les activités avec démarche administrative',
      { demarches_administratives: '1' },
      { demarche: FiltreDeDemarche('Avec') },
    ],
    [
      'les activités sans démarche administrative',
      { demarches_administratives: '0' },
      { demarche: FiltreDeDemarche('Sans') },
    ],
    [
      'les bénéficiaires',
      { beneficiaires: BENEFICIAIRE },
      { beneficiaires: [BeneficiaireId(BENEFICIAIRE)] },
    ],
    [
      'la période',
      { du: '2026-01-01', au: '2026-01-31' },
      {
        periode: {
          du: new Date('2026-01-01T00:00:00.000Z'),
          au: new Date('2026-01-31T00:00:00.000Z'),
        },
      },
    ],
  ])('lisent dans l’URL %s', (_, parametres, attendus) => {
    expect(criteresDeLAdresse(parametres)).toEqual({
      ...CRITERES_VIDES,
      ...attendus,
    })
  })
})

describe('critères de valeurs absentes', () => {
  it('sont vides', () => {
    expect(criteresDesFiltres({ du: null, au: null })).toEqual(CRITERES_VIDES)
  })
})

describe('période ordonnée', () => {
  const premierJanvier = new Date('2026-01-01T00:00:00.000Z')
  const trenteEtUnJanvier = new Date('2026-01-31T00:00:00.000Z')

  it('garde une période d’un seul jour', () => {
    expect(periodeOrdonnee({ du: premierJanvier, au: premierJanvier })).toEqual(
      { du: premierJanvier, au: premierJanvier },
    )
  })

  it('écarte une période qui finit avant de commencer', () => {
    expect(
      periodeOrdonnee({ du: trenteEtUnJanvier, au: premierJanvier }),
    ).toBeNull()
  })

  it('écarte une période sans début', () => {
    expect(periodeOrdonnee({ du: null, au: premierJanvier })).toBeNull()
  })

  it('écarte une période sans fin qui commence à l’origine des temps Unix', () => {
    expect(
      periodeOrdonnee({ du: new Date('1970-01-01T00:00:00.000Z'), au: null }),
    ).toBeNull()
  })

  it('écarte une période sans fin', () => {
    expect(periodeOrdonnee({ du: premierJanvier, au: null })).toBeNull()
  })
})

describe('critères des statistiques', () => {
  it('gardent chaque borne de la période en jour', () => {
    expect(
      criteresDesStatistiquesDesFiltres({
        du: new Date('2026-01-31T00:00:00.000Z'),
        au: null,
      }),
    ).toEqual({
      ...CRITERES_VIDES,
      periode: { du: Jour('2026-01-31'), au: null },
    })
  })
})
