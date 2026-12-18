import { describe, expect, it } from 'vitest'
import {
  hrefDeLActeur,
  hrefDesActeurs,
  hrefDesLieux,
  hrefDesStatistiquesDuMediateur,
  hrefDuReseau,
} from './liens.presenter'

describe('liens', () => {
  it('mène au réseau du département', () => {
    expect(hrefDuReseau('69')).toBe('/coop/mon-reseau/69')
  })

  it('mène aux acteurs du département', () => {
    expect(hrefDesActeurs('69')).toBe('/coop/mon-reseau/69/acteurs')
  })

  it('mène aux lieux du département', () => {
    expect(hrefDesLieux('69')).toBe('/coop/mon-reseau/69/lieux')
  })

  it('mène à la fiche de l’acteur', () => {
    expect(hrefDeLActeur('69', 'a1')).toBe('/coop/mon-reseau/69/acteurs/a1')
  })

  it('mène à une section de la fiche de l’acteur', () => {
    expect(hrefDeLActeur('69', 'a1', 'lieux')).toBe(
      '/coop/mon-reseau/69/acteurs/a1#lieux',
    )
  })

  it('mène aux statistiques du médiateur', () => {
    expect(hrefDesStatistiquesDuMediateur('m1')).toBe(
      '/coop/mes-statistiques?mediateurs=m1',
    )
  })
})
