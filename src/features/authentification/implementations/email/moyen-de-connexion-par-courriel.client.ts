import type { CallbacksOptions } from 'next-auth'
import Email from 'next-auth/providers/email'
import {
  branche,
  estPreview,
  previewBranchAuthFallbacks,
} from '@/configuration/projet'
import { expediteur, serveurSmtp } from '@/configuration/smtp'
import { signaler } from '@/configuration/telemetry/serveur'
import { sendVerificationRequest } from './send-verification-request.mutation'
import {
  lireLUtilisateurALaConnexion,
  type UtilisateurALaConnexion,
} from './utilisateur-a-la-connexion.transfer'

const donneesACompleter = (user: UtilisateurALaConnexion) => {
  if (user.firstName && user.lastName && user.siret) {
    return null
  }
  const [partieLocale = ''] = user.email.split('@')
  const [prenomDeLAdresse, nomDeLAdresse] = partieLocale.split('.')
  return {
    userId: user.id,
    firstName: user.firstName || prenomDeLAdresse || 'User',
    lastName: user.lastName || nomDeLAdresse || '-',
    phone: user.phone || null,
    siret: user.siret || previewBranchAuthFallbacks.anctSiret,
  }
}

const affichage: {
  readonly via: 'courriel'
  readonly branchePreview: string | null
} = { via: 'courriel', branchePreview: estPreview() ? branche() : null }

export const moyenDeConnexionParCourriel = {
  fournisseurs: () => [
    Email({
      server: serveurSmtp,
      from: expediteur,
      sendVerificationRequest,
    }),
  ],
  aLaConnexion:
    ({
      garantirLeRoleCoordinateur,
      enregistrerLesDonneesDeLUtilisateur,
      enregistrerLaDerniereConnexion,
    }: {
      garantirLeRoleCoordinateur: (userId: string) => Promise<unknown>
      enregistrerLesDonneesDeLUtilisateur: (donnees: {
        userId: string
        firstName: string
        lastName: string
        phone: string | null
        siret: string | null
      }) => Promise<void>
      enregistrerLaDerniereConnexion: (connexion: {
        userId: string
      }) => Promise<void>
    }): CallbacksOptions['signIn'] =>
    (params) => {
      if (params.email?.verificationRequest) {
        return true
      }

      if (params.account?.provider !== 'email' || !params.user.id) {
        return true
      }

      const lu = lireLUtilisateurALaConnexion(params.user)
      if (!lu.success) {
        signaler(lu.error)
        return true
      }

      const user = lu.data
      const aCompleter = donneesACompleter(user)
      if (aCompleter !== null) {
        enregistrerLesDonneesDeLUtilisateur(aCompleter).catch((error) => {
          signaler(error)
        })
      }

      garantirLeRoleCoordinateur(user.id).catch((error: unknown) => {
        signaler(error)
      })

      enregistrerLaDerniereConnexion({ userId: params.user.id }).catch(
        (error) => {
          signaler(error)
        },
      )
      return true
    },
  affichage,
}
