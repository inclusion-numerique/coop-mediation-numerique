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
  LieuActiviteId,
  MediateurId,
  SourceDeLActivite,
  TagId,
  ThematiqueRecherchee,
  TypeDActivite,
} from '../../domain'
import { filtreDesActivites } from './criteres-des-activites.sql'

const filtre = (criteres: Partial<CriteresDesActivites>) =>
  filtreDesActivites({ ...CRITERES_VIDES, ...criteres })

const traduction = (criteres: Partial<CriteresDesActivites>) => {
  const sql = filtre(criteres)
  return [sql.sql.replace(/\s+/g, ' '), sql.values]
}

describe('filtre SQL des activités', () => {
  it('ne restreint rien sans critère', () => {
    expect(filtre({}).sql).toBe('TRUE')
  })

  it('passe toutes les valeurs en paramètres, jamais dans le texte', () => {
    const sql = filtre({
      periode: { du: new Date('2026-01-01'), au: new Date('2026-03-31') },
      types: [TypeDActivite('Individuel')],
      lieux: [LieuActiviteId('a0000000-0000-4000-8000-000000000001')],
      communes: [CodeInsee('69123')],
      departements: [CodeDepartement('2A')],
      thematiques: [ThematiqueRecherchee('Email')],
      tags: [TagId('d0000000-0000-4000-8000-000000000001')],
      employeuses: [EmployeuseId(42)],
    })
    expect(sql.sql).not.toMatch(/69123|2A|email|individuel|a0000000|42/)
    expect(sql.values).toEqual([
      new Date('2026-01-01'),
      new Date('2026-03-31'),
      ['individuel'],
      ['a0000000-0000-4000-8000-000000000001'],
      ['69123'],
      ['2A%'],
      ['email'],
      ['d0000000-0000-4000-8000-000000000001'],
      [42],
    ])
  })

  it.each([
    [{ origine: FiltreDOrigine('RendezVous') }, 'act.rdv_id IS NOT NULL'],
    [{ origine: FiltreDOrigine('HorsRendezVous') }, 'act.rdv_id IS NULL'],
    [{ source: SourceDeLActivite('ImportV1') }, 'act.v1_cra_id IS NOT NULL'],
    [{ source: SourceDeLActivite('Coop') }, 'act.v1_cra_id IS NULL'],
  ])('traduit %o', (criteres, attendu) => {
    expect(filtre(criteres).sql).toBe(attendu)
  })

  it('lit le dispositif figé sur l’activité à sa date', () => {
    const sql = filtre({ dispositif: FiltreDeDispositif('HorsDispositif') })
    expect([sql.sql, sql.values]).toEqual(['NOT act.conseiller_numerique', []])
  })

  it.each<[string, Partial<CriteresDesActivites>, readonly unknown[]]>([
    [
      'les bénéficiaires accompagnés',
      {
        beneficiaires: [BeneficiaireId('e0000000-0000-4000-8000-000000000001')],
      },
      [
        'EXISTS ( SELECT 1 FROM accompagnements acc WHERE acc.activite_id = act.id AND acc.beneficiaire_id = ANY(?::uuid[]) )',
        [['e0000000-0000-4000-8000-000000000001']],
      ],
    ],
    [
      'les médiateurs',
      { mediateurs: [MediateurId('c0000000-0000-4000-8000-000000000001')] },
      [
        'act.mediateur_id = ANY(?::uuid[])',
        [['c0000000-0000-4000-8000-000000000001']],
      ],
    ],
    [
      'les conseillers numériques',
      { dispositif: FiltreDeDispositif('ConseillersNumeriques') },
      ['act.conseiller_numerique', []],
    ],
    [
      'les activités avec démarche administrative',
      { demarche: FiltreDeDemarche('Avec') },
      [
        '?::thematique = ANY(act.thematiques)',
        ['aide_aux_demarches_administratives'],
      ],
    ],
    [
      'les activités sans démarche administrative',
      { demarche: FiltreDeDemarche('Sans') },
      [
        'NOT (?::thematique = ANY(act.thematiques))',
        ['aide_aux_demarches_administratives'],
      ],
    ],
    [
      'les communes du lieu',
      { communes: [CodeInsee('69123')] },
      [
        'COALESCE(str.code_insee, act.lieu_code_insee) = ANY(?::text[])',
        [['69123']],
      ],
    ],
  ])('traduit le filtre sur %s', (_, criteres, attendu) => {
    expect(traduction(criteres)).toEqual(attendu)
  })
})
