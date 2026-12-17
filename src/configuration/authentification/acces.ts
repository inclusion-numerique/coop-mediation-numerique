import { notFound, redirect } from 'next/navigation'
import type { NextRequest } from 'next/server'
import { cache } from 'react'
import 'server-only'
import type { UtilisateurDeLaSession } from '@/features/authentification/domain/utilisateur-de-la-session'
import { utilisateurDeLaSessionOuverte } from '@/features/authentification/implementations/prisma/utilisateur-de-la-session.query'
import {
  empreinteDeSessionDesCookies,
  lireLEmpreinteDeSession,
} from '@/features/authentification/implementations/session/empreinte-de-session.query'
import { creerWithAdminRoute } from '@/features/authentification/middlewares/with-admin-route'
import { creerWithAuth } from '@/features/authentification/middlewares/with-auth'
import { creerLesAuthentifications } from '@/features/authentification/middlewares/with-utilisateur-authentifie'

const utilisateurDeLEmpreinte = cache(utilisateurDeLaSessionOuverte)

const utilisateurDeLaSession =
  async (): Promise<UtilisateurDeLaSession | null> =>
    utilisateurDeLEmpreinte(await lireLEmpreinteDeSession())

const utilisateurDeLaRequete = (
  request: NextRequest,
): Promise<UtilisateurDeLaSession | null> =>
  utilisateurDeLaSessionOuverte(empreinteDeSessionDesCookies(request.cookies))

export const getSessionUser = utilisateurDeLaSession

export const withAuth = creerWithAuth(utilisateurDeLaSession)

export const withAdminRoute = creerWithAdminRoute(utilisateurDeLaRequete)

export const {
  authenticateUser,
  authenticateMediateur,
  authenticateCoordinateur,
  authenticateMediateurOrCoordinateur,
  authenticateAdmin,
} = creerLesAuthentifications({
  lireLUtilisateur: utilisateurDeLaSession,
  rediriger: redirect,
  introuvable: notFound,
})
