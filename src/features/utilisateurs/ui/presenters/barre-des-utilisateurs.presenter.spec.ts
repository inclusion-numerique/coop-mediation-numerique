import { describe, expect, it } from 'vitest'
import { filtresDesUtilisateurs } from '../filtres/utilisateurs.filtre'
import { barreDesUtilisateurs } from './barre-des-utilisateurs.presenter'

const CHEMIN = '/administration/utilisateurs'

const AUCUNE_OPTION = {
  employeuses: [],
  coordinateurs: [],
  lieux: [],
  communes: [],
  departements: [],
}

const OPTIONS = {
  employeuses: [
    { value: '12', label: 'Médiathèque' },
    { value: '99', label: 'Mairie' },
  ],
  coordinateurs: [
    { value: '0d1a1e7e-1f2b-4c3d-8e4f-5a6b7c8d9e0f', label: 'Jeanne Martin' },
  ],
  lieux: [
    { value: '8a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d', label: 'Tiers-lieu' },
  ],
  communes: [{ value: '69123', label: 'Lyon' }],
  departements: [{ value: '69', label: '69 · Rhône' }],
}

const barrePour = (
  parametres: Readonly<Record<string, string>>,
  options: Parameters<typeof barreDesUtilisateurs>[0]['options'],
) =>
  barreDesUtilisateurs({
    adresse: { chemin: CHEMIN, parametres },
    valeurs: filtresDesUtilisateurs.charger(parametres),
    options,
  })

const TOUS_LES_FILTRES = {
  recherche: 'jea',
  statut: 'nouveau7',
  employeuses: '12,34',
  coordinateurs: '0d1a1e7e-1f2b-4c3d-8e4f-5a6b7c8d9e0f',
  lieux: '8a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d',
  communes: '69123',
  departements: '69',
}

describe('barre des filtres des utilisateurs', () => {
  it('nomme chaque filtre actif par le libellé de son option', () => {
    expect(
      barrePour(TOUS_LES_FILTRES, OPTIONS).etiquettes.map(
        ({ libelle }) => libelle,
      ),
    ).toEqual([
      'Nouveau J+7',
      'Médiathèque',
      '34',
      'Jeanne Martin',
      'Tiers-lieu',
      'Lyon',
      '69 · Rhône',
    ])
  })

  it('décrit l’export par chaque filtre précédé de son préfixe', () => {
    expect(
      barrePour({ statut: 'nouveau7', employeuses: '12' }, OPTIONS).export
        .libelles,
    ).toEqual(['Nouveau J+7', 'Employeuse : Médiathèque'])
  })

  it('transmet à l’export la requête des filtres actifs', () => {
    expect(
      barrePour({ statut: 'nouveau7', employeuses: '12' }, OPTIONS).export
        .requete,
    ).toBe('statut=nouveau7&employeuses=12')
  })

  it('transmet à l’export la recherche saisie', () => {
    expect(barrePour({ recherche: 'jea' }, OPTIONS).export.recherche).toBe(
      'jea',
    )
  })

  it('n’exporte aucune recherche quand rien n’est saisi', () => {
    expect(barrePour({}, OPTIONS).export.recherche).toBeNull()
  })

  it('mène à la liste sans aucun filtre', () => {
    expect(barrePour(TOUS_LES_FILTRES, OPTIONS).sansFiltres).toBe(CHEMIN)
  })

  it('ne garde des options que celles qui sont choisies', () => {
    expect(barrePour(TOUS_LES_FILTRES, OPTIONS).choisies).toEqual({
      employeuses: [{ value: '12', label: 'Médiathèque' }],
      coordinateurs: OPTIONS.coordinateurs,
      lieux: OPTIONS.lieux,
      communes: OPTIONS.communes,
      departements: OPTIONS.departements,
    })
  })

  it('ne choisit aucune option sans filtre', () => {
    expect(barrePour({}, OPTIONS).choisies).toEqual(AUCUNE_OPTION)
  })
})
