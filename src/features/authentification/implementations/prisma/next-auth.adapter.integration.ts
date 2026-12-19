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

const JOUR = 24 * 60 * 60 * 1000

describe('durée de vie d’une session', () => {
  const userId = v4()
  const sessionRecente = v4()
  const sessionSansActivite = v4()
  const sessionTropAncienne = v4()
  const sessionTropAncienneMaisActive = v4()
  const ouvertureRecente = new Date(Date.now() - 3 * JOUR)
  const expiresProlongee = new Date(Date.now() + 4 * JOUR)
  const ouvertureTropAncienne = new Date(Date.now() - 15 * JOUR)

  const dans = (jours: number) => new Date(Date.now() + jours * JOUR)

  const ouverteLe = async (sessionToken: string) =>
    (
      await prismaClient.session.findFirstOrThrow({
        where: { sessionToken: empreinteDuJeton(sessionToken) },
      })
    ).ouverteLe

  beforeAll(async () => {
    await prismaClient.user.create({
      data: { id: userId, email: `duree+${userId}@test.gouv.fr` },
    })
    await Promise.all(
      [
        { sessionToken: sessionRecente, expires: dans(2) },
        { sessionToken: sessionSansActivite, expires: dans(-1) },
        { sessionToken: sessionTropAncienne, expires: dans(4) },
        { sessionToken: sessionTropAncienneMaisActive, expires: dans(4) },
      ].map((session) => adapter.createSession({ ...session, userId })),
    )
    await prismaClient.session.updateMany({
      where: { sessionToken: empreinteDuJeton(sessionRecente) },
      data: { ouverteLe: ouvertureRecente },
    })
    await prismaClient.session.updateMany({
      where: {
        sessionToken: {
          in: [
            empreinteDuJeton(sessionTropAncienne),
            empreinteDuJeton(sessionTropAncienneMaisActive),
          ],
        },
      },
      data: { ouverteLe: ouvertureTropAncienne },
    })
    await adapter.getSessionAndUser(sessionTropAncienne)
    await adapter.updateSession({
      sessionToken: sessionRecente,
      expires: expiresProlongee,
    })
  })

  afterAll(async () => {
    await prismaClient.user.delete({ where: { id: userId } })
  })

  it('une session ouverte depuis moins de 14 jours et active est valide', async () => {
    expect(
      (await adapter.getSessionAndUser(sessionRecente))?.session,
    ).toMatchObject({ sessionToken: sessionRecente })
  })

  it('une session sans activité depuis plus de 4 jours n’est plus valide', async () => {
    expect(await adapter.getSessionAndUser(sessionSansActivite)).toBeNull()
  })

  it('une session ouverte depuis plus de 14 jours n’est plus valide, même active', async () => {
    expect(
      await adapter.getSessionAndUser(sessionTropAncienneMaisActive),
    ).toBeNull()
  })

  it('une session refusée parce qu’elle est trop ancienne est supprimée', async () => {
    expect(
      await prismaClient.session.count({
        where: { sessionToken: empreinteDuJeton(sessionTropAncienne) },
      }),
    ).toBe(0)
  })

  it('une session active depuis moins de 4 jours est prolongée', async () => {
    expect(
      (
        await prismaClient.session.findFirstOrThrow({
          where: { sessionToken: empreinteDuJeton(sessionRecente) },
        })
      ).expires,
    ).toEqual(expiresProlongee)
  })

  it('prolonger une session active ne repousse pas sa date d’ouverture', async () => {
    expect(await ouverteLe(sessionRecente)).toEqual(ouvertureRecente)
  })
})
