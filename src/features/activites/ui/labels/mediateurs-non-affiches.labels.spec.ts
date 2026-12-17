import { describe, expect, it } from 'vitest'
import { mediateursNonAffiches } from './mediateurs-non-affiches.labels'

describe('médiateurs non affichés', () => {
  it('invite à chercher depuis les suggestions', () => {
    expect(mediateursNonAffiches({ nombre: 6, enRecherche: false })).toBe(
      '6 médiateurs ne sont pas affichés, saisissez un nom ou une adresse électronique',
    )
  })

  it('invite à préciser une recherche déjà saisie', () => {
    expect(mediateursNonAffiches({ nombre: 4, enRecherche: true })).toBe(
      '4 médiateurs ne sont pas affichés, précisez votre recherche',
    )
  })

  it('s’accorde au singulier', () => {
    expect(mediateursNonAffiches({ nombre: 1, enRecherche: true })).toBe(
      '1 médiateur n’est pas affiché, précisez votre recherche',
    )
  })
})
