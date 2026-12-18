import { describe, expect, it } from 'vitest'
import { FiltresDesStatistiquesValidation } from './filtres-des-statistiques.params'

const departements = (valeur: string | string[]) =>
  FiltresDesStatistiquesValidation.parse({ departements: valeur }).departements

const estAccepte = (filtres: Record<string, unknown>) =>
  FiltresDesStatistiquesValidation.safeParse(filtres).success

describe('lecture des listes de filtres des statistiques', () => {
  it.each([
    ['une liste séparée par des virgules', '01, 02,69', ['01', '02', '69']],
    ['un paramètre répété', ['01', '02,69'], ['01', '02', '69']],
    ['des éléments vides', ',01,,', ['01']],
    ['des éléments invalides', "01,ZZ,02') OR 1=1 --", ['01']],
    ['une chaîne vide', '', []],
  ])('lit %s', (_, valeur, attendu) => {
    expect(departements(valeur)).toEqual(attendu)
  })

  it('retire les espaces autour d’un identifiant', () => {
    expect(
      FiltresDesStatistiquesValidation.parse({
        mediateurs: ' 3f2504e0-4f89-41d3-9a0c-0305e82c3301 ',
      }).mediateurs,
    ).toEqual(['3f2504e0-4f89-41d3-9a0c-0305e82c3301'])
  })

  it('ne garde que les structures employeuses faites de chiffres', () => {
    expect(
      FiltresDesStatistiquesValidation.parse({
        structuresEmployeuses: '123,12a,a12,4,',
      }).structuresEmployeuses,
    ).toEqual(['123', '4'])
  })
})

describe('lecture des listes fermées des statistiques', () => {
  it('lit une liste séparée par des virgules', () => {
    expect(
      FiltresDesStatistiquesValidation.parse({ types: 'individuel, collectif' })
        .types,
    ).toEqual(['individuel', 'collectif'])
  })

  it('lit un paramètre répété', () => {
    expect(
      FiltresDesStatistiquesValidation.parse({ rdvs: ['seen', 'noshow'] }).rdvs,
    ).toEqual(['seen', 'noshow'])
  })

  it('refuse une valeur hors de la liste', () => {
    expect(estAccepte({ types: 'individuel,inconnu' })).toBe(false)
  })
})

describe('lecture des dates et de la source des statistiques', () => {
  it('accepte un jour au format année-mois-jour', () => {
    expect(estAccepte({ du: '2026-01-05', au: '2026-12-31' })).toBe(true)
  })

  it.each([
    'x2026-01-05',
    '2026-01-05x',
    '226-01-05',
    '2026-1-05',
    '2026-01-5',
    'aaaa-01-05',
    '2026-bb-05',
    '2026-01-cc',
  ])('refuse le jour %s', (du) => {
    expect(estAccepte({ du })).toBe(false)
  })

  it.each(['', 'v1', 'v2'])('accepte la source « %s »', (source) => {
    expect(estAccepte({ source })).toBe(true)
  })

  it('refuse une source inconnue', () => {
    expect(estAccepte({ source: 'v3' })).toBe(false)
  })
})
