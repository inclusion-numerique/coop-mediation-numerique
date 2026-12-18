import { describe, expect, it } from 'vitest'
import {
  adresseDExport,
  adressesDesExports,
  derniereDuFiltreDePeriode,
  groupesDesStatistiques,
  periodeChoisieDans,
  periodeDActivite,
  titreDesStatistiques,
} from './statistiques-en-administration.presenter'

describe('statistiques en administration', () => {
  it('nomme la période d’activité', () => {
    expect(periodeDActivite('2022-03-15', '2024-10-30')).toBe(
      'Du 15/03/2022 au 30/10/2024',
    )
  })

  it('signale l’absence d’activité', () => {
    expect(periodeDActivite(null, null)).toBe('Aucune activité enregistrée')
  })

  it('reporte la période choisie dans l’adresse d’export', () => {
    expect(
      adresseDExport('/export/statistiques', {
        du: '2023-01-01',
        au: '2023-12-31',
      }),
    ).toBe('/export/statistiques?du=2023-01-01&au=2023-12-31')
  })

  it('exporte toute la période sans période choisie', () => {
    expect(adresseDExport('/export/statistiques', {})).toBe(
      '/export/statistiques',
    )
  })

  it('lit la période choisie et écarte une date invalide', () => {
    expect(
      periodeChoisieDans({ du: '2023-01-01', au: 'demain', recherche: 'x' }),
    ).toStrictEqual({ du: '2023-01-01' })
  })

  it.each([
    ['sans première activité', null, '2024-10-30'],
    ['sans dernière activité', '2022-03-15', null],
  ])('signale l’absence d’activité %s', (_, premiere, derniere) => {
    expect(periodeDActivite(premiere, derniere)).toBe(
      'Aucune activité enregistrée',
    )
  })

  it('précise que les statistiques d’un coordinateur comprennent son équipe', () => {
    expect(titreDesStatistiques({ coordinateur: true })).toBe(
      'Statistiques, équipe comprise',
    )
  })

  it('titre simplement les statistiques d’un médiateur', () => {
    expect(titreDesStatistiques({ coordinateur: false })).toBe('Statistiques')
  })

  it('place les exports sous la fiche de l’utilisateur', () => {
    expect(adressesDesExports('42')).toEqual({
      statistiques: '/administration/utilisateurs/42/export/statistiques',
      accompagnements: '/administration/utilisateurs/42/export/accompagnements',
    })
  })

  it('donne au filtre de période la dernière activité', () => {
    expect(derniereDuFiltreDePeriode('2022-03-15')).toEqual(
      new Date('2022-03-15'),
    )
  })

  it('laisse le filtre de période ouvert sans activité', () => {
    expect(derniereDuFiltreDePeriode(null)).toBeUndefined()
  })
})

const part = (label: string, count: number, proportion: number) => ({
  label,
  count,
  proportion,
})

const statistiques = {
  totaux: {
    activites: {
      total: 1107,
      individuels: { total: 1040, proportion: 94 },
      collectifs: { total: 67, proportion: 6, participants: 372 },
    },
    accompagnements: {
      total: 1412,
      individuels: { total: 1040, proportion: 74 },
      collectifs: { total: 372, proportion: 26 },
    },
    beneficiaires: { total: 980, nouveaux: 0, suivis: 120, anonymes: 860 },
  },
  repartition: {
    typeActivites: [part('Individuel', 1040, 94), part('Collectif', 67, 6)],
    durees: [part('Moins de 30 min', 10, 100)],
    typeLieu: [part('À distance', 3, 100)],
    thematiques: [
      part('E-mail', 2, 20),
      part('Banque', 0, 0),
      part('Diagnostic', 8, 80),
    ],
    thematiquesDemarches: [],
    materiels: [part('Ordinateur', 5, 100)],
  },
  profil: {
    genres: [part('Féminin', 6, 60), part('Masculin', 4, 40)],
    trancheAges: [part('18 - 24 ans', 1, 100)],
    statutsSocial: [part('Retraité', 1, 100)],
  },
  lieux: [part('Médiathèque', 3, 30), part('Mairie', 7, 70)],
  coordination: null,
}

describe('groupes des statistiques en administration', () => {
  it('écrit chaque total avec sa part', () => {
    expect(groupesDesStatistiques({ ...statistiques, periode: {} })[1]).toEqual(
      {
        titre: 'Accompagnements',
        lignes: [
          { libelle: 'Total', valeur: '1\u202f412' },
          { libelle: 'Individuels', valeur: '1\u202f040\u00a0(74\u00a0%)' },
          { libelle: 'Collectifs', valeur: '372\u00a0(26\u00a0%)' },
        ],
      },
    )
  })

  it('ne donne pas de nouveaux bénéficiaires sans période bornée', () => {
    expect(
      groupesDesStatistiques({ ...statistiques, periode: { du: '2024-01-01' } })
        .find(({ titre }) => titre === 'Bénéficiaires')
        ?.lignes.at(-1),
    ).toEqual({
      libelle: 'Nouveaux',
      valeur: 'Sur une période choisie seulement',
    })
  })

  it('trie les thématiques par nombre et écarte celles à zéro', () => {
    expect(
      groupesDesStatistiques({ ...statistiques, periode: {} }).find(
        ({ titre }) => titre === 'Thématiques',
      )?.lignes,
    ).toEqual([
      { libelle: 'Diagnostic', valeur: '8\u00a0(80\u00a0%)' },
      { libelle: 'E-mail', valeur: '2\u00a0(20\u00a0%)' },
    ])
  })

  it('signale une répartition vide', () => {
    expect(
      groupesDesStatistiques({ ...statistiques, periode: {} }).find(
        ({ titre }) => titre === 'Démarches administratives',
      )?.lignes,
    ).toEqual([{ libelle: 'Aucune', valeur: '0' }])
  })

  it('n’ajoute la coordination qu’à un coordinateur', () => {
    expect(
      groupesDesStatistiques({ ...statistiques, periode: {} }).some(
        ({ titre }) => titre.startsWith('Activités de coordination'),
      ),
    ).toBe(false)
  })

  it('compte les activités de coordination en cumul', () => {
    expect(
      groupesDesStatistiques({
        ...statistiques,
        coordination: [{ libelle: 'Réunion', nombre: 4 }],
        periode: {},
      }).at(-1),
    ).toEqual({
      titre: 'Activités de coordination, sur toute la période d’activité',
      lignes: [{ libelle: 'Réunion', valeur: '4' }],
    })
  })

  it('arrondit les parts à l’entier', () => {
    expect(
      groupesDesStatistiques({
        ...statistiques,
        repartition: {
          ...statistiques.repartition,
          thematiques: [part('Bureautique', 2, 66.667)],
        },
        periode: {},
      }).find(({ titre }) => titre === 'Thématiques')?.lignes,
    ).toEqual([{ libelle: 'Bureautique', valeur: '2\u00a0(67\u00a0%)' }])
  })

  it('ne donne pas de nouveaux bénéficiaires sans début de période', () => {
    expect(
      groupesDesStatistiques({ ...statistiques, periode: { au: '2024-12-31' } })
        .find(({ titre }) => titre === 'Bénéficiaires')
        ?.lignes.at(-1),
    ).toEqual({
      libelle: 'Nouveaux',
      valeur: 'Sur une période choisie seulement',
    })
  })

  it('présente toutes les statistiques d’une période bornée', () => {
    expect(
      groupesDesStatistiques({
        ...statistiques,
        totaux: {
          ...statistiques.totaux,
          beneficiaires: { ...statistiques.totaux.beneficiaires, nouveaux: 12 },
        },
        periode: { du: '2024-01-01', au: '2024-12-31' },
      }),
    ).toStrictEqual([
      {
        titre: 'Activités',
        lignes: [
          { libelle: 'Total', valeur: '1\u202f107' },
          { libelle: 'Individuelles', valeur: '1\u202f040\u00a0(94\u00a0%)' },
          { libelle: 'Collectives (ateliers)', valeur: '67\u00a0(6\u00a0%)' },
          { libelle: 'Participants aux ateliers', valeur: '372' },
        ],
      },
      {
        titre: 'Accompagnements',
        lignes: [
          { libelle: 'Total', valeur: '1\u202f412' },
          { libelle: 'Individuels', valeur: '1\u202f040\u00a0(74\u00a0%)' },
          { libelle: 'Collectifs', valeur: '372\u00a0(26\u00a0%)' },
        ],
      },
      {
        titre: 'Bénéficiaires',
        lignes: [
          { libelle: 'Total', valeur: '980' },
          { libelle: 'Suivis', valeur: '120' },
          { libelle: 'Anonymes', valeur: '860' },
          { libelle: 'Nouveaux', valeur: '12' },
        ],
      },
      {
        titre: 'Types d’activité',
        lignes: [
          { libelle: 'Individuel', valeur: '1\u202f040\u00a0(94\u00a0%)' },
          { libelle: 'Collectif', valeur: '67\u00a0(6\u00a0%)' },
        ],
      },
      {
        titre: 'Durées des accompagnements',
        lignes: [
          { libelle: 'Moins de 30 min', valeur: '10\u00a0(100\u00a0%)' },
        ],
      },
      {
        titre: 'Types de lieu',
        lignes: [{ libelle: 'À distance', valeur: '3\u00a0(100\u00a0%)' }],
      },
      {
        titre: 'Matériel utilisé',
        lignes: [{ libelle: 'Ordinateur', valeur: '5\u00a0(100\u00a0%)' }],
      },
      {
        titre: 'Thématiques',
        lignes: [
          { libelle: 'Diagnostic', valeur: '8\u00a0(80\u00a0%)' },
          { libelle: 'E-mail', valeur: '2\u00a0(20\u00a0%)' },
        ],
      },
      {
        titre: 'Démarches administratives',
        lignes: [{ libelle: 'Aucune', valeur: '0' }],
      },
      {
        titre: 'Genre des bénéficiaires',
        lignes: [
          { libelle: 'Féminin', valeur: '6\u00a0(60\u00a0%)' },
          { libelle: 'Masculin', valeur: '4\u00a0(40\u00a0%)' },
        ],
      },
      {
        titre: 'Tranche d’âge des bénéficiaires',
        lignes: [{ libelle: '18 - 24 ans', valeur: '1\u00a0(100\u00a0%)' }],
      },
      {
        titre: 'Statut social des bénéficiaires',
        lignes: [{ libelle: 'Retraité', valeur: '1\u00a0(100\u00a0%)' }],
      },
      {
        titre: 'Lieux d’activité',
        lignes: [
          { libelle: 'Mairie', valeur: '7\u00a0(70\u00a0%)' },
          { libelle: 'Médiathèque', valeur: '3\u00a0(30\u00a0%)' },
        ],
      },
    ])
  })
})
