import type { Route } from 'next'
import { describe, expect, it } from 'vitest'
import { CompteDeLaSessionId } from '../domain/compte-de-la-session-id'
import { CourrielDeLaSession } from '../domain/courriel-de-la-session'
import { RoleDeLaSession } from '../domain/role-de-la-session'
import type { UtilisateurDeLaSession } from '../domain/utilisateur-de-la-session'
import { creerLesAuthentifications } from './with-utilisateur-authentifie'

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

const rediriger = (route: Route): never => {
  throw new Error(`redirection vers ${route}`)
}

const introuvable = (): never => {
  throw new Error('introuvable')
}

const avec = (connecte: UtilisateurDeLaSession | null) =>
  creerLesAuthentifications({
    lireLUtilisateur: async () => connecte,
    rediriger,
    introuvable,
  })

describe('authentification des pages', () => {
  it('rend l’utilisateur connecté', async () => {
    expect(await avec(utilisateur).authenticateUser()).toEqual(utilisateur)
  })

  it('renvoie à la connexion sans session', async () => {
    await expect(avec(null).authenticateUser()).rejects.toThrow(
      'redirection vers /connexion',
    )
  })

  it('renvoie vers la page demandée sans session', async () => {
    await expect(avec(null).authenticateUser('/')).rejects.toThrow(
      'redirection vers /',
    )
  })

  it('rend le médiateur connecté', async () => {
    expect(await avec(mediateur).authenticateMediateur()).toEqual(mediateur)
  })

  it('renvoie à la connexion un compte qui n’est pas médiateur', async () => {
    await expect(avec(coordinateur).authenticateMediateur()).rejects.toThrow(
      'redirection vers /connexion',
    )
  })

  it('rend le coordinateur connecté', async () => {
    expect(await avec(coordinateur).authenticateCoordinateur()).toEqual(
      coordinateur,
    )
  })

  it('renvoie à la connexion un compte qui n’est pas coordinateur', async () => {
    await expect(avec(mediateur).authenticateCoordinateur()).rejects.toThrow(
      'redirection vers /connexion',
    )
  })

  it('accepte un médiateur là où un médiateur ou un coordinateur est attendu', async () => {
    expect(await avec(mediateur).authenticateMediateurOrCoordinateur()).toEqual(
      mediateur,
    )
  })

  it('renvoie à la connexion un compte sans rôle là où un médiateur ou un coordinateur est attendu', async () => {
    await expect(
      avec(utilisateur).authenticateMediateurOrCoordinateur(),
    ).rejects.toThrow('redirection vers /connexion')
  })

  it('rend l’administrateur connecté', async () => {
    expect(await avec(administrateur).authenticateAdmin()).toEqual(
      administrateur,
    )
  })

  it('répond introuvable à qui n’est pas administrateur', async () => {
    await expect(avec(utilisateur).authenticateAdmin()).rejects.toThrow(
      'introuvable',
    )
  })
})
