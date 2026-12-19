import { v4 } from 'uuid'
import { describe, expect, it } from 'vitest'
import { prismaClient } from '@/configuration/prisma'
import { enregistrerLaDerniereConnexion } from '@/features/authentification/implementations/prisma/derniere-connexion.mutation'
import { nextAuthOptions } from './next-auth.client'

const aucuneAction = async () => undefined

const options = nextAuthOptions({
  moyenDeConnexion: {
    fournisseurs: () => [],
    aLaConnexion: () => async () => true,
  },
  garantirLeRoleCoordinateur: aucuneAction,
  importerLEmployeuseProConnect: aucuneAction,
  synchroniserLaPersonne: aucuneAction as never,
  empreinteDuJeton: (jeton) => jeton,
  garderLIdToken: aucuneAction,
  enregistrerLaDerniereConnexion,
  signaler: () => undefined,
})

describe('dernière connexion du compte', () => {
  it('est renseignée sur le compte créé après une première connexion', async () => {
    const id = v4()
    await prismaClient.user.create({
      data: { id, email: `connexion+${id}@test.gouv.fr`, isFixture: true },
    })

    await options.events?.signIn?.({
      user: { id },
      account: null,
      isNewUser: true,
    })

    const compte = await prismaClient.user.findUniqueOrThrow({
      where: { id },
      select: { lastLogin: true },
    })
    expect(compte.lastLogin).toBeInstanceOf(Date)
  })
})
