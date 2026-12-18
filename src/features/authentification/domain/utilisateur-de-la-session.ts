import type { CompteDeLaSessionId } from './compte-de-la-session-id'
import type { CourrielDeLaSession } from './courriel-de-la-session'
import type { ProfilDInscription } from './profil-d-inscription'
import type { RoleDeLaSession } from './role-de-la-session'

export type UtilisateurDeLaSession = {
  readonly id: CompteDeLaSessionId
  readonly firstName: string | null
  readonly lastName: string | null
  readonly name: string | null
  readonly email: CourrielDeLaSession
  readonly phone: string | null
  readonly siret: string | null
  readonly role: RoleDeLaSession
  readonly isFixture: boolean
  readonly profilInscription: ProfilDInscription | null
  readonly acceptationCgu: Date | null
  readonly timezone: string
  readonly isConseillerNumerique: boolean
  readonly emailVerified: string | null
  readonly created: string | null
  readonly updated: string | null
  readonly hasSeenOnboarding: string | null
  readonly inscriptionValidee: string | null
  readonly lieuxActiviteRenseignes: string | null
  readonly usurper: { readonly id: string } | null
  readonly emplois: {
    readonly id: string
    readonly structure: {
      readonly nom: string | null
      readonly codeInsee: string | null
    }
  }[]
  readonly mediateur:
    | ({ readonly id: string; readonly isVisible: boolean } & {
        readonly coordinations: {
          readonly coordinateur: {
            readonly id: string
            readonly user: { readonly name: string | null }
            readonly mediateursCoordonnes: {
              readonly id: string
              readonly mediateurId: string
              readonly suppression: Date | null
            }[]
          }
        }[]
        readonly _count: { readonly enActivite: number }
      })
    | null
  readonly coordinateur:
    | ({ readonly id: string } & {
        readonly mediateursCoordonnes: { readonly mediateurId: string }[]
        readonly ancienMediateursCoordonnes: { readonly mediateurId: string }[]
      })
    | null
  readonly rdvAccount:
    | ({
        readonly id: number
        readonly error: string | null
        readonly includeRdvsInActivitesList: boolean
        readonly invalidWebhookOrganisationIds: number[]
      } & {
        readonly hasOauthTokens: boolean
        readonly deconnexion: string | null
        readonly jetonDAcces: boolean
        readonly created: string | null
        readonly updated: string | null
        readonly lastSynced: string | null
        readonly syncFrom: string | null
        readonly organisations: {
          readonly id: number
          readonly name: string
          readonly email: string | null
        }[]
      })
    | null
}

export const aUneStructureEmployeuse = <
  T extends { readonly emplois: unknown[] },
>(
  user: T,
): user is T & {
  readonly emplois: [T['emplois'][number], ...T['emplois'][number][]]
} => {
  return user.emplois.length > 0
}
