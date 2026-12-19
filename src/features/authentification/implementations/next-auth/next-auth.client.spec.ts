import { describe, expect, it } from 'vitest'
import { nextAuthOptions } from './next-auth.client'

const JOUR_EN_SECONDES = 24 * 60 * 60

const options = nextAuthOptions({
  moyenDeConnexion: {
    fournisseurs: () => [],
    aLaConnexion: () => async () => true,
  },
  garantirLeRoleCoordinateur: async () => undefined,
  importerLEmployeuseProConnect: async () => undefined,
  synchroniserLaPersonne: async () => undefined,
  empreinteDuJeton: (jeton) => jeton,
  garderLIdToken: async () => undefined,
})

describe('durée des sessions', () => {
  it('une session expire après quatre jours sans activité', () => {
    expect(options.session?.maxAge).toBe(4 * JOUR_EN_SECONDES)
  })

  it('l’activité prolonge la session au plus une fois par heure', () => {
    expect(options.session?.updateAge).toBe(60 * 60)
  })
})
