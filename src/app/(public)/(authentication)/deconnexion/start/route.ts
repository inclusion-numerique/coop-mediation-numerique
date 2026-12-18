import { type NextRequest, NextResponse } from 'next/server'
import {
  connexionParProConnect,
  getServerUrl,
} from '@/configuration/projet/serveur'
import { supprimerSession } from '@/features/authentification/abilities/se-deconnecter/implementations/prisma'
import { stateAleatoire } from '@/features/authentification/implementations/crypto/state-aleatoire.adapter'
import {
  cookieDeLaDeconnexion,
  cookieDeLIdToken,
  DECONNEXION_EN_COURS,
  ID_TOKEN,
} from '@/features/authentification/implementations/proconnect/cookie-de-deconnexion.params'
import { deconnexionEnCours } from '@/features/authentification/implementations/proconnect/deconnexion-en-cours.transfer'
import { generateProconnectSignoutUrl } from '@/features/authentification/implementations/proconnect/proconnect-signout.transfer'
import {
  empreinteDeSessionDesCookies,
  secureSessionCookie,
  sessionCookie,
} from '@/features/authentification/implementations/session/empreinte-de-session.query'
import { cheminInterne } from '@/libraries/chemin-interne'

export const dynamic = 'force-dynamic'
export const revalidate = 0

const redirectionVers = (adresse: string) =>
  NextResponse.redirect(adresse, { status: 303 })

const fermerLaSessionDuNavigateur = (reponse: NextResponse) => {
  reponse.cookies.set(secureSessionCookie, '', { maxAge: 0, secure: true })
  reponse.cookies.set(sessionCookie, '', { maxAge: 0 })
  reponse.cookies.set(ID_TOKEN, '', { ...cookieDeLIdToken(), maxAge: 0 })
  return reponse
}

export const GET = async (request: NextRequest) => {
  const destination = cheminInterne(
    request.nextUrl.searchParams.get('callbackUrl'),
  )
  const retour = getServerUrl(destination, { absolutePath: true })

  const empreinte = empreinteDeSessionDesCookies(request.cookies)

  if (!empreinte) {
    return redirectionVers(retour)
  }

  await supprimerSession(empreinte)

  if (!connexionParProConnect()) {
    return fermerLaSessionDuNavigateur(redirectionVers(retour))
  }

  const state = stateAleatoire()
  const reponse = fermerLaSessionDuNavigateur(
    redirectionVers(
      generateProconnectSignoutUrl({
        idTokenHint: request.cookies.get(ID_TOKEN)?.value ?? null,
        state,
      }),
    ),
  )
  reponse.cookies.set(
    DECONNEXION_EN_COURS,
    deconnexionEnCours({ state, destination }),
    cookieDeLaDeconnexion(),
  )
  return reponse
}
