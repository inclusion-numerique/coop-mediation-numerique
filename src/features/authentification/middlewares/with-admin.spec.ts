import { describe, expect, it } from 'vitest'
import { ServerActionError, ServerActionSuccess } from '@/libraries/nextjs'
import { CompteDeLaSessionId } from '../domain/compte-de-la-session-id'
import { CourrielDeLaSession } from '../domain/courriel-de-la-session'
import { RoleDeLaSession } from '../domain/role-de-la-session'
import type { UtilisateurDeLaSession } from '../domain/utilisateur-de-la-session'
import { withAdmin } from './with-admin'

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

const administrateur: UtilisateurDeLaSession = {
  ...utilisateur,
  role: RoleDeLaSession('Admin'),
}

const suivant = async (ctx: object) => ServerActionSuccess(ctx)

describe('withAdmin', () => {
  it('laisse passer un administrateur', async () => {
    expect(
      await withAdmin()({ user: administrateur }, undefined, suivant),
    ).toEqual(ServerActionSuccess({ user: administrateur }))
  })

  it('refuse un utilisateur qui n’est pas administrateur', async () => {
    expect(
      await withAdmin()({ user: utilisateur }, undefined, suivant),
    ).toEqual(ServerActionError('ActionInterdite'))
  })
})
