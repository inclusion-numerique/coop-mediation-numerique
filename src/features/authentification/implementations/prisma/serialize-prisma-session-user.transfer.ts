import { CompteDeLaSessionId } from '@/features/authentification/domain/compte-de-la-session-id'
import { CourrielDeLaSession } from '@/features/authentification/domain/courriel-de-la-session'
import { ProfilDInscription } from '@/features/authentification/domain/profil-d-inscription'
import { RoleDeLaSession } from '@/features/authentification/domain/role-de-la-session'
import type { UtilisateurDeLaSession } from '@/features/authentification/domain/utilisateur-de-la-session'
import type {
  PrismaSessionUsupper,
  UtilisateurDeLaSessionRow,
} from '@/features/authentification/implementations/prisma/utilisateur-de-la-session.select'
import { splitMediateursCoordonnes } from './coordination-de-la-session.transfer'

const emploisDeLaSession = (
  personneMain: UtilisateurDeLaSessionRow['personneMain'],
): UtilisateurDeLaSession['emplois'] =>
  personneMain?.employeuseActuelle
    ? [
        {
          id: String(personneMain.employeuseActuelle.structureAdministrativeId),
          structure: {
            nom: personneMain.employeuseActuelle.nom,
            codeInsee: personneMain.employeuseActuelle.codeInsee,
          },
        },
      ]
    : []

const rdvAccountDeLaSession = (
  rdvAccount: UtilisateurDeLaSessionRow['rdvAccount'],
) =>
  rdvAccount
    ? {
        id: rdvAccount.id,
        hasOauthTokens: Boolean(
          rdvAccount.accessToken && rdvAccount.refreshToken,
        ),
        error: rdvAccount.error ?? null,
        deconnexion: rdvAccount.deleted?.toISOString() ?? null,
        jetonDAcces: (rdvAccount.accessToken ?? '').trim() !== '',
        includeRdvsInActivitesList: rdvAccount.includeRdvsInActivitesList,
        created: rdvAccount.created.toISOString(),
        updated: rdvAccount.updated.toISOString(),
        syncFrom: rdvAccount.syncFrom?.toISOString() ?? null,
        lastSynced: rdvAccount.lastSynced?.toISOString() ?? null,
        organisations: rdvAccount.organisations.map(
          ({ organisation }) => organisation,
        ),
        invalidWebhookOrganisationIds: rdvAccount.invalidWebhookOrganisationIds,
      }
    : null

export const serializePrismaSessionUser = (
  prismaSessionUser: UtilisateurDeLaSessionRow,
  usurper?: PrismaSessionUsupper,
): UtilisateurDeLaSession => ({
  id: CompteDeLaSessionId(prismaSessionUser.id),
  firstName: prismaSessionUser.firstName,
  lastName: prismaSessionUser.lastName,
  name: prismaSessionUser.name,
  email: CourrielDeLaSession(prismaSessionUser.email),
  phone: prismaSessionUser.phone,
  siret: prismaSessionUser.siret,
  role: RoleDeLaSession(prismaSessionUser.role === 'Admin' ? 'Admin' : 'User'),
  isFixture: prismaSessionUser.isFixture,
  profilInscription:
    prismaSessionUser.profilInscription === null
      ? null
      : ProfilDInscription(prismaSessionUser.profilInscription),
  acceptationCgu: prismaSessionUser.acceptationCgu,
  timezone: prismaSessionUser.timezone,
  mediateur: prismaSessionUser.mediateur,
  emplois: emploisDeLaSession(prismaSessionUser.personneMain),
  isConseillerNumerique:
    prismaSessionUser.personneMain?.conseillerNumeriqueEnPoste != null,
  coordinateur: splitMediateursCoordonnes(prismaSessionUser.coordinateur),
  emailVerified: prismaSessionUser.emailVerified?.toISOString() ?? null,
  created: prismaSessionUser.created.toISOString(),
  updated: prismaSessionUser.updated.toISOString(),
  hasSeenOnboarding: prismaSessionUser.hasSeenOnboarding?.toISOString() ?? null,
  inscriptionValidee:
    prismaSessionUser.inscriptionValidee?.toISOString() ?? null,
  lieuxActiviteRenseignes:
    prismaSessionUser.lieuxActiviteRenseignes?.toISOString() ?? null,
  usurper: usurper ?? null,
  rdvAccount: rdvAccountDeLaSession(prismaSessionUser.rdvAccount),
})
