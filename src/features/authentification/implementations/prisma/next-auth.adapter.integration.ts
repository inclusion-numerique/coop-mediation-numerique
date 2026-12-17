import { v4 } from 'uuid'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { prismaClient } from '@/configuration/prisma'
import { empreinteDuJeton } from '../crypto/empreinte-du-jeton.adapter'
import { nextAuthAdapter } from './next-auth.adapter'
import { utilisateurDeLaSessionOuverte } from './utilisateur-de-la-session.query'

const adapter = nextAuthAdapter({
  synchroniserLaPersonne: async () => undefined,
  fournisseurQuiVerifieLAdresse: 'proconnect',
  empreinteDuJeton,
})

const expires = new Date('2099-01-01')

describe('jetons de connexion en base', () => {
  const userId = v4()
  const sessionToken = v4()

  const enBase = () =>
    prismaClient.session.findFirstOrThrow({ where: { userId } })

  beforeAll(async () => {
    await prismaClient.user.create({
      data: { id: userId, email: `jetons+${userId}@test.gouv.fr` },
    })
    await adapter.createSession({ sessionToken, userId, expires })
    await adapter.linkAccount({
      userId,
      type: 'oauth',
      provider: 'proconnect',
      providerAccountId: userId,
      access_token: 'jeton-d-acces',
      refresh_token: 'jeton-de-renouvellement',
      id_token: 'jeton-d-identite',
    })
  })

  afterAll(async () => {
    await prismaClient.user.delete({ where: { id: userId } })
  })

  it('la base ne contient pas le jeton de session', async () => {
    expect((await enBase()).sessionToken).not.toBe(sessionToken)
  })

  it('le jeton du navigateur retrouve sa session', async () => {
    expect(
      (await adapter.getSessionAndUser(sessionToken))?.session,
    ).toMatchObject({ sessionToken, userId })
  })

  it('la valeur lue en base, présentée comme jeton, n’ouvre aucune session', async () => {
    expect(
      await adapter.getSessionAndUser((await enBase()).sessionToken),
    ).toBeNull()
  })

  it('le jeton non haché ne désigne aucun utilisateur', async () => {
    expect(await utilisateurDeLaSessionOuverte(sessionToken)).toBeNull()
  })

  it('prolonger la session ne change pas le jeton du navigateur', async () => {
    expect(
      await adapter.updateSession({ sessionToken, expires }),
    ).toMatchObject({ sessionToken })
  })

  it('aucun jeton de ProConnect n’est gardé avec le compte', async () => {
    expect(
      await prismaClient.account.findFirstOrThrow({
        where: { userId },
        select: { access_token: true, refresh_token: true, id_token: true },
      }),
    ).toEqual({ access_token: null, refresh_token: null, id_token: null })
  })
})

describe('fin d’une session', () => {
  const userId = v4()
  const sessionToken = v4()

  beforeAll(async () => {
    await prismaClient.user.create({
      data: { id: userId, email: `fin+${userId}@test.gouv.fr` },
    })
    await adapter.createSession({ sessionToken, userId, expires })
    await adapter.deleteSession(sessionToken)
  })

  afterAll(async () => {
    await prismaClient.user.delete({ where: { id: userId } })
  })

  it('supprime la session du jeton du navigateur', async () => {
    expect(await prismaClient.session.count({ where: { userId } })).toBe(0)
  })
})
