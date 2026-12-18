import { cookies } from 'next/headers'
import type { NextRequest } from 'next/server'
import NextAuth from 'next-auth'
import { geocoder } from '@/configuration/ban'
import { connexionParProConnect } from '@/configuration/projet/serveur'
import { signaler } from '@/configuration/telemetry/serveur'
import { empreinteDuJeton } from '@/features/authentification/implementations/crypto/empreinte-du-jeton.adapter'
import { moyenDeConnexionParCourriel } from '@/features/authentification/implementations/email/moyen-de-connexion-par-courriel.client'
import { nextAuthOptions } from '@/features/authentification/implementations/next-auth/next-auth.client'
import { enregistrerLaDerniereConnexion } from '@/features/authentification/implementations/prisma/derniere-connexion.mutation'
import {
  cookieDeLIdToken,
  ID_TOKEN,
} from '@/features/authentification/implementations/proconnect/cookie-de-deconnexion.params'
import { moyenDeConnexionProConnect } from '@/features/authentification/implementations/proconnect/moyen-de-connexion-proconnect.client'
import { rattacherAUneEmployeuse } from '@/features/employeuse/abilities/rattacher-a-une-employeuse/domain/rattacher-a-une-employeuse'
import { etablissementDepuisSiret } from '@/features/employeuse/abilities/rattacher-a-une-employeuse/implementations/api-entreprise/etablissement-depuis-siret.query'
import { statutDeConseillerNumerique } from '@/features/employeuse/abilities/rattacher-a-une-employeuse/implementations/prisma/conseiller-numerique-en-poste.query'
import { creerLEmployeuse } from '@/features/employeuse/abilities/rattacher-a-une-employeuse/implementations/prisma/creer-l-employeuse.mutation'
import { lireLesEmployeusesDuSiret } from '@/features/employeuse/abilities/rattacher-a-une-employeuse/implementations/prisma/employeuses-du-siret.query'
import { enregistrerLeRattachement } from '@/features/employeuse/abilities/rattacher-a-une-employeuse/implementations/prisma/enregistrer-le-rattachement.mutation'
import { UtilisateurId } from '@/features/employeuse/domain'
import {
  ensurePersonneMain,
  synchroniserPersonne,
} from '@/features/registre-des-personnes/implementations/prisma/registre-personne.mutation'
import { garantirLeRoleCoordinateurDuDispositif } from '@/features/utilisateurs/abilities/garantir-le-role-coordinateur-du-dispositif/domain/garantir-le-role-coordinateur-du-dispositif'
import { creerLeRoleCoordinateur } from '@/features/utilisateurs/abilities/garantir-le-role-coordinateur-du-dispositif/implementations/prisma/creer-le-role-coordinateur.mutation'
import {
  aLeRoleCoordinateur,
  coordonneDansLeDispositif,
} from '@/features/utilisateurs/abilities/garantir-le-role-coordinateur-du-dispositif/implementations/prisma/role-coordinateur.query'
import { UtilisateurId as IdentifiantDuCompte } from '@/features/utilisateurs/domain'
import { Siret } from '@/libraries/insee'
import { isFirewallUserAgent } from '@/libraries/nextjs'

const rattacher = rattacherAUneEmployeuse({
  lireLEtablissement: etablissementDepuisSiret,
  lireLeStatutDeConseillerNumerique: statutDeConseillerNumerique,
  lireLesEmployeusesDuSiret,
  creerLEmployeuse: creerLEmployeuse({ geocoder }),
  enregistrerLeRattachement: enregistrerLeRattachement({
    garantirLaPersonne: ensurePersonneMain,
    synchroniserLaPersonne: synchroniserPersonne,
  }),
})

export const dynamic = 'force-dynamic'
export const revalidate = 0

const options = nextAuthOptions({
  moyenDeConnexion: connexionParProConnect()
    ? moyenDeConnexionProConnect
    : moyenDeConnexionParCourriel,
  garantirLeRoleCoordinateur: (utilisateurId: string) => {
    const compte = IdentifiantDuCompte.safe(utilisateurId)
    return Promise.resolve(
      compte === null
        ? undefined
        : garantirLeRoleCoordinateurDuDispositif({
            aLeRoleCoordinateur,
            coordonneDansLeDispositif,
            creerLeRoleCoordinateur:
              creerLeRoleCoordinateur(synchroniserPersonne),
          })({ utilisateurId: compte }),
    )
  },
  importerLEmployeuseProConnect: ({ userId, siret }) => {
    const utilisateur = UtilisateurId.safe(userId)
    return Promise.resolve(
      utilisateur === null
        ? undefined
        : rattacher({
            userId: utilisateur,
            source: { _tag: 'ProConnect', siret: Siret.safe(siret ?? '') },
            maintenant: new Date(),
          }),
    )
  },
  synchroniserLaPersonne: synchroniserPersonne,
  empreinteDuJeton,
  enregistrerLaDerniereConnexion,
  signaler,
  garderLIdToken: async (idToken) => {
    ;(await cookies()).set(ID_TOKEN, idToken, cookieDeLIdToken())
  },
})

const handler = (
  req: NextRequest,
  res: { params: Promise<{ nextauth: string[] }> },
) => {
  if (isFirewallUserAgent(req)) {
    return new Response('Bad Request', { status: 400 })
  }

  return NextAuth(req, res, options)
}

export { handler as GET, handler as POST }
