import { describe, expect, it } from 'vitest'
import type { LieuAuPanier } from '../forms/panier.form-data'
import { destination } from './destination.presenter'

const RETOUR = '/coop/mes-lieux-activite'

const lieu = (champs: Partial<LieuAuPanier> = {}): LieuAuPanier => ({
  id: null,
  structureCartographieNationaleId: null,
  nom: 'Tiers-lieu du Port',
  siret: null,
  adresse: '12 quai du Port',
  commune: 'Rochefort',
  codePostal: '17300',
  codeInsee: '17299',
  ...champs,
})

describe('où mène l’ajout, une fois fait', () => {
  it('mène à la fiche du lieu quand un seul a été ajouté', () => {
    expect(destination([lieu()], ['lieu-rejoint'], RETOUR)).toBe(
      '/coop/mon-reseau/17/lieux/lieu-rejoint',
    )
  })

  it('revient d’où l’on vient quand plusieurs lieux ont été ajoutés', () => {
    expect(
      destination([lieu(), lieu({ nom: 'Autre' })], ['un', 'deux'], RETOUR),
    ).toBe(RETOUR)
  })

  it('revient d’où l’on vient quand le panier et les lieux rejoints divergent', () => {
    expect(destination([lieu(), lieu()], ['un'], RETOUR)).toBe(RETOUR)
  })

  it('revient d’où l’on vient quand un lieu en a rejoint plusieurs', () => {
    expect(destination([lieu()], ['un', 'deux'], RETOUR)).toBe(RETOUR)
  })

  it('revient d’où l’on vient quand le panier est vide', () => {
    expect(destination([], ['un'], RETOUR)).toBe(RETOUR)
  })

  it('revient d’où l’on vient quand rien n’a été rejoint', () => {
    expect(destination([lieu()], [], RETOUR)).toBe(RETOUR)
  })

  it('mène sous le département par défaut quand le lieu ajouté n’a pas de commune', () => {
    expect(
      destination([lieu({ codeInsee: null })], ['lieu-rejoint'], RETOUR),
    ).toBe('/coop/mon-reseau/75/lieux/lieu-rejoint')
  })
})
