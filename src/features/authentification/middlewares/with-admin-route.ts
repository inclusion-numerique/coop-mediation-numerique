import { type NextRequest, NextResponse } from 'next/server'
import type { RoleDeLaSession } from '@/features/authentification/domain/role-de-la-session'

export const creerWithAdminRoute =
  (
    lireLUtilisateurDeLaRequete: (
      request: NextRequest,
    ) => Promise<{ readonly role: RoleDeLaSession } | null>,
  ) =>
  async (
    _ctx: object,
    request: NextRequest,
  ): Promise<{ ctx: object } | NextResponse> =>
    (await lireLUtilisateurDeLaRequete(request))?.role === 'Admin'
      ? { ctx: {} }
      : new NextResponse('Unauthorized', { status: 401 })
