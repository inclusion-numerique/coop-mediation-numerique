import { describe, expect, it } from 'vitest'
import { filtresDeToutesLesActivites } from '../../../../ui/filtres/toutes-les-activites.filtre'
import {
  cheminDImpressionDesStatistiques,
  classeurPresenteAvec,
  libelleDuMediateur,
} from './export.presenter'

const LIEU = 'd0000000-0000-4000-8000-000000000001'
const MEDIATEUR = 'c0000000-0000-4000-8000-000000000001'
const BENEFICIAIRE = 'e0000000-0000-4000-8000-000000000001'
const TAG = 'f0000000-0000-4000-8000-000000000001'

type NomsDesFiltres = Parameters<
  ReturnType<typeof classeurPresenteAvec>
>[0]['noms']

const AUCUN_NOM: NomsDesFiltres = {
  beneficiaires: [],
  mediateurs: [],
  employeuses: [],
  communes: [],
  departements: [],
  lieux: [],
  tags: [],
}

const EXPORT_VIDE = {
  activites: [],
  colonnes: { personnel: true, source: false },
}

const classeur = (parametres: Record<string, string>, noms: NomsDesFiltres) =>
  classeurPresenteAvec(filtresDeToutesLesActivites.charger(parametres))({
    noms,
    exportDes: EXPORT_VIDE,
    fuseau: 'Europe/Paris',
  })

describe('libellé d’un médiateur filtré dans l’export', () => {
  it.each<{ cas: string; ancien: boolean; libelle: string }>([
    {
      cas: 'nomme un membre par son nom',
      ancien: false,
      libelle: 'Ada Lovelace',
    },
    {
      cas: 'signale un ancien membre',
      ancien: true,
      libelle: 'Ancien membre - Ada Lovelace',
    },
  ])('$cas', ({ ancien, libelle }) => {
    expect(libelleDuMediateur({ nom: 'Ada Lovelace', ancien })).toBe(libelle)
  })
})

describe('classeur présenté avec les filtres de l’export', () => {
  it.each<[string, Record<string, string>, Partial<NomsDesFiltres>, string]>([
    [
      'un lieu',
      { lieux: LIEU },
      { lieux: [{ id: LIEU, nom: 'Médiathèque' }] },
      'Médiathèque',
    ],
    [
      'une commune',
      { communes: '69123' },
      { communes: [{ codeInsee: '69123', nom: 'Lyon' }] },
      'Lyon',
    ],
    [
      'un département',
      { departements: '69' },
      { departements: [{ code: '69', nom: 'Rhône' }] },
      'Rhône',
    ],
    [
      'un tag',
      { tags: TAG },
      { tags: [{ id: TAG, nom: 'Rentrée' }] },
      'Rentrée',
    ],
    [
      'une structure employeuse',
      { structuresEmployeuses: '17' },
      { employeuses: [{ id: 17, nom: 'Mairie de Lyon' }] },
      'Mairie de Lyon',
    ],
    [
      'une structure employeuse sans nom',
      { structuresEmployeuses: '17' },
      { employeuses: [{ id: 17, nom: null }] },
      '',
    ],
    [
      'un ancien médiateur',
      { mediateurs: MEDIATEUR },
      { mediateurs: [{ mediateurId: MEDIATEUR, nom: 'Ada', ancien: true }] },
      'Ancien membre - Ada',
    ],
    [
      'un bénéficiaire',
      { beneficiaires: BENEFICIAIRE },
      { beneficiaires: [{ id: BENEFICIAIRE, nom: 'Marie Curie' }] },
      'Marie Curie',
    ],
  ])('nomment %s', (_, parametres, noms, libelle) => {
    expect(
      classeur(parametres, { ...AUCUN_NOM, ...noms }).filtres.map(
        ({ label }) => label,
      ),
    ).toEqual([libelle])
  })

  it('donnent le titre du filtre comme type', () => {
    expect(
      classeur({ lieux: LIEU }, AUCUN_NOM).filtres.map(({ type }) => type),
    ).toEqual(['Lieux d’accompagnement'])
  })

  it('accompagnent le contenu du classeur', () => {
    expect(classeur({}, AUCUN_NOM)).toMatchObject({
      filtres: [],
      lignes: [],
      total: 0,
    })
  })
})

describe('chemin d’impression des statistiques', () => {
  it('imprime les statistiques sans filtre', () => {
    expect(cheminDImpressionDesStatistiques('')).toBe(
      '/coop/mes-statistiques?print=true',
    )
  })

  it('ajoute les filtres de la requête', () => {
    expect(cheminDImpressionDesStatistiques('types=individuel')).toBe(
      '/coop/mes-statistiques?print=true&types=individuel',
    )
  })
})
