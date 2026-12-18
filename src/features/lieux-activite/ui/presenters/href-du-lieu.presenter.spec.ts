import { Adresse } from '@gouvfr-anct/lieux-de-mediation-numerique'
import { describe, expect, it } from 'vitest'
import { LieuId } from '../../domain/identifiants/lieu-id'
import {
  hrefDeFusionDuLieu,
  hrefDeModificationDuLieu,
  hrefDuLieu,
  hrefDuLieuAFusionner,
  hrefDuLieuEnListe,
} from './href-du-lieu.presenter'

const LIEU = LieuId('550e8400-e29b-41d4-a716-446655440000')

describe('lien vers la fiche d’un lieu', () => {
  it('mène sous le département du lieu', () => {
    expect(hrefDuLieu({ id: 'lieu-1', codeInsee: '97411' })).toBe(
      '/coop/mon-reseau/974/lieux/lieu-1',
    )
  })

  it('mène sous le département par défaut quand le lieu n’a pas de commune', () => {
    expect(hrefDuLieu({ id: 'lieu-1', codeInsee: null })).toBe(
      '/coop/mon-reseau/75/lieux/lieu-1',
    )
  })

  it('mène depuis une liste sous le département de l’adresse du lieu', () => {
    expect(
      hrefDuLieuEnListe({
        id: LIEU,
        adresse: Adresse({
          voie: '12 quai du Port',
          commune: 'Rochefort',
          code_postal: '17300',
          code_insee: '17299',
        }),
      }),
    ).toBe(`/coop/mon-reseau/17/lieux/${LIEU}`)
  })

  it('mène depuis une liste sous le département par défaut sans adresse', () => {
    expect(hrefDuLieuEnListe({ id: LIEU, adresse: null })).toBe(
      `/coop/mon-reseau/75/lieux/${LIEU}`,
    )
  })
})

describe('liens de l’administration d’un lieu', () => {
  it('mène à la modification du lieu', () => {
    expect(hrefDeModificationDuLieu('lieu-1')).toBe(
      '/administration/lieux-activite/lieu-1/modifier',
    )
  })

  it('mène à la fusion du lieu', () => {
    expect(hrefDeFusionDuLieu('lieu-1')).toBe(
      '/administration/lieux-activite/lieu-1/merge',
    )
  })

  it('mène à la fusion d’un lieu dans sa cible', () => {
    expect(hrefDuLieuAFusionner('cible-1', 'lieu-1')).toBe(
      '/administration/lieux-activite/cible-1/merge/lieu-1',
    )
  })
})
