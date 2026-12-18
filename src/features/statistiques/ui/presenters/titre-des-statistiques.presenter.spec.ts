import { describe, expect, it } from 'vitest'
import { titreDesStatistiques } from './titre-des-statistiques.presenter'

const coordinateur = { id: 'c0000000-0000-4000-8000-000000000001' }
const mediateur = { id: 'a0000000-0000-4000-8000-000000000001' }

describe('titre des statistiques', () => {
  it('titre simplement les statistiques d’un coordinateur qui n’accompagne pas', () => {
    expect(titreDesStatistiques({ coordinateur, mediateur: null })).toBe(
      'Statistiques',
    )
  })

  it.each([
    ['d’un médiateur', { coordinateur: null, mediateur }],
    ['d’un coordinateur qui accompagne', { coordinateur, mediateur }],
    ['d’un compte sans rôle', { coordinateur: null, mediateur: null }],
  ])('rend personnelles les statistiques %s', (_, utilisateur) => {
    expect(titreDesStatistiques(utilisateur)).toBe('Mes statistiques')
  })
})
