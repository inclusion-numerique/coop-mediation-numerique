import { PrismaAdapter } from '@auth/prisma-adapter'
import type {
  Adapter,
  AdapterAccount,
  AdapterSession,
  AdapterUser,
} from 'next-auth/adapters'
import { v4 } from 'uuid'
import { prismaClient } from '@/configuration/prisma'
import type { SynchroniserLaPersonne } from '@/features/authentification/implementations/prisma/synchroniser-la-personne.mutation'

const adapterAvecLesMethodesRequises = (): Adapter & {
  createUser: Exclude<Adapter['createUser'], undefined>
  createSession: Exclude<Adapter['createSession'], undefined>
  getSessionAndUser: Exclude<Adapter['getSessionAndUser'], undefined>
  updateSession: Exclude<Adapter['updateSession'], undefined>
  deleteSession: Exclude<Adapter['deleteSession'], undefined>
} => {
  const prismaAdapter = PrismaAdapter(prismaClient)

  const {
    createUser,
    createSession,
    getSessionAndUser,
    updateSession,
    deleteSession,
  } = prismaAdapter

  if (!createUser) {
    throw new Error('prismaAdapter.createUser is undefined')
  }
  if (!createSession) {
    throw new Error('prismaAdapter.createSession is undefined')
  }
  if (!getSessionAndUser) {
    throw new Error('prismaAdapter.getSessionAndUser is undefined')
  }
  if (!updateSession) {
    throw new Error('prismaAdapter.updateSession is undefined')
  }
  if (!deleteSession) {
    throw new Error('prismaAdapter.deleteSession is undefined')
  }

  return {
    ...prismaAdapter,
    createUser,
    createSession,
    getSessionAndUser,
    updateSession,
    deleteSession,
  }
}

const prismaAdapter = adapterAvecLesMethodesRequises()

const creerLeCompte =
  (synchroniserLaPersonne: SynchroniserLaPersonne) =>
  (data: Omit<AdapterUser, 'id'>) =>
    prismaClient.$transaction(async (transaction) => {
      const compte = await transaction.user.create({ data })
      await synchroniserLaPersonne(transaction, compte.id)
      return compte
    })

const compteALier = (account: AdapterAccount) => ({
  userId: account.userId,
  type: account.type,
  provider: account.provider,
  providerAccountId: account.providerAccountId,
})

const avecLeJeton = <T extends AdapterSession>(
  session: T,
  sessionToken: string,
): T => ({ ...session, sessionToken })

const ENREGISTREMENT_INTROUVABLE = 'P2025'

const estUneSessionDejaSupprimee = (error: unknown): boolean =>
  typeof error === 'object' &&
  error !== null &&
  'code' in error &&
  error.code === ENREGISTREMENT_INTROUVABLE

export const nextAuthAdapter = ({
  synchroniserLaPersonne,
  fournisseurQuiVerifieLAdresse,
  empreinteDuJeton,
}: {
  synchroniserLaPersonne: SynchroniserLaPersonne
  fournisseurQuiVerifieLAdresse: string
  empreinteDuJeton: (jeton: string) => string
}) =>
  ({
    ...prismaAdapter,
    createUser: async (user: Omit<AdapterUser, 'id'>) => {
      const {
        provider,
        ...rest
      }: Omit<AdapterUser, 'id'> & { readonly provider?: unknown } = user

      const info = { id: v4(), ...rest }

      if (provider === fournisseurQuiVerifieLAdresse) {
        return creerLeCompte(synchroniserLaPersonne)({
          ...info,
          emailVerified: new Date(),
        })
      }
      return creerLeCompte(synchroniserLaPersonne)(info)
    },
    createSession: async (session) =>
      avecLeJeton(
        await prismaAdapter.createSession({
          ...session,
          sessionToken: empreinteDuJeton(session.sessionToken),
        }),
        session.sessionToken,
      ),
    getSessionAndUser: async (sessionToken) => {
      const trouvee = await prismaAdapter.getSessionAndUser(
        empreinteDuJeton(sessionToken),
      )
      return trouvee
        ? { ...trouvee, session: avecLeJeton(trouvee.session, sessionToken) }
        : null
    },
    updateSession: async (session) => {
      const modifiee = await prismaAdapter.updateSession({
        ...session,
        sessionToken: empreinteDuJeton(session.sessionToken),
      })
      return modifiee ? avecLeJeton(modifiee, session.sessionToken) : null
    },
    deleteSession: async (sessionToken) => {
      try {
        await prismaAdapter.deleteSession(empreinteDuJeton(sessionToken))
      } catch (error) {
        if (estUneSessionDejaSupprimee(error)) {
          return
        }
        throw error
      }
    },
    linkAccount: async (account: AdapterAccount) => {
      await prismaClient.account.create({ data: compteALier(account) })
    },
  }) satisfies Adapter
