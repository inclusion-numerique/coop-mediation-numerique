import { describe, expect, it } from 'vitest'
import { ServerActionError, ServerActionSuccess } from '@/libraries/nextjs'
import { CompteDeLaSessionId } from '../domain/compte-de-la-session-id'
import { CourrielDeLaSession } from '../domain/courriel-de-la-session'
import { RoleDeLaSession } from '../domain/role-de-la-session'
import type { UtilisateurDeLaSession } from '../domain/utilisateur-de-la-session'
import { withMediateur } from './with-mediateur'

const utilisateur: UtilisateurDeLaSession = {
  id: CompteDeLaSessionId('compte-1'),
  email: CourrielDeLaSession('camille.exemple@example.com'),
  phone: null,
  firstName: 'Camille',
  lastName: 'Exemple',
  name: 'Camille Exemple',
  role: RoleDeLaSession('User'),
  siret: null,
  updated: null,
  created: null,
  hasSeenOnboarding: null,
  emailVerified: null,
  isFixture: false,
  usurper: null,
  isConseillerNumerique: false,
  coordinateur: null,
  emplois: [],
  inscriptionValidee: '2026-06-01T10:00:00.000Z',
  lieuxActiviteRenseignes: null,
  mediateur: null,
  profilInscription: null,
  acceptationCgu: null,
  rdvAccount: null,
  timezone: 'Europe/Paris',
}

const mediateur: UtilisateurDeLaSession = {
  ...utilisateur,
  mediateur: {
    id: 'mediateur-1',
    isVisible: true,
    coordinations: [],
    _count: { enActivite: 0 },
  },
}

const coordinateur: UtilisateurDeLaSession = {
  ...utilisateur,
  coordinateur: {
    id: 'coordinateur-1',
    mediateursCoordonnes: [],
    ancienMediateursCoordonnes: [],
  },
}

const suivant = async (ctx: object) => ServerActionSuccess(ctx)

describe('withMediateur', () => {
  it('transmet le médiateur à la suite de l’action', async () => {
    expect(
      await withMediateur()({ user: mediateur }, undefined, suivant),
    ).toEqual(ServerActionSuccess({ mediateur: { id: 'mediateur-1' } }))
  })

  it('refuse un utilisateur qui n’est pas médiateur', async () => {
    expect(
      await withMediateur()({ user: coordinateur }, undefined, suivant),
    ).toEqual(ServerActionError('ActionInterdite'))
  })
})
