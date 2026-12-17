import { type NextRequest, NextResponse } from 'next/server'
import { getServerUrl } from '@/configuration/projet/serveur'
import {
  cookieDeLaDeconnexion,
  DECONNEXION_EN_COURS,
} from '@/features/authentification/implementations/proconnect/cookie-de-deconnexion.params'
import { destinationDemandee } from '@/features/authentification/implementations/proconnect/deconnexion-en-cours.transfer'
import { cheminInterne } from '@/libraries/chemin-interne'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const GET = (request: NextRequest) => {
  const destination = cheminInterne(
    destinationDemandee({
      stateRecu: request.nextUrl.searchParams.get('state'),
      enCours: request.cookies.get(DECONNEXION_EN_COURS)?.value,
    }),
  )

  const reponse = NextResponse.redirect(
    getServerUrl(destination, { absolutePath: true }),
    { status: 303 },
  )
  reponse.cookies.set(DECONNEXION_EN_COURS, '', {
    ...cookieDeLaDeconnexion(),
    maxAge: 0,
  })
  return reponse
}
