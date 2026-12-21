import { describe, expect, it } from 'vitest'
import { nextAuthOptions } from './next-auth.client'

const aucuneAction = async () => undefined

type Dependances = Parameters<typeof nextAuthOptions>[0]

const optionsAvec = (remplacements: Partial<Dependances> = {}) =>
  nextAuthOptions({
    moyenDeConnexion: {
      fournisseurs: () => [],
      aLaConnexion: () => async () => true,
    },
    garantirLeRoleCoordinateur: aucuneAction,
    importerLEmployeuseProConnect: aucuneAction,
    synchroniserLaPersonne: aucuneAction,
    empreinteDuJeton: (jeton) => jeton,
    garderLIdToken: aucuneAction,
    enregistrerLaDerniereConnexion: aucuneAction,
    signaler: () => undefined,
    ...remplacements,
  })

const signaleurQuiGarde = () => {
  const signalees: unknown[] = []
  return {
    signalees,
    signaler: (error: unknown) => {
      signalees.push(error)
    },
  }
}

const connexionDe = (id: string, isNewUser: boolean) => ({
  user: { id },
  account: null,
  isNewUser,
})

const enregistrementsDe = async (connexion: ReturnType<typeof connexionDe>) => {
  const enregistrements: string[] = []
  const options = optionsAvec({
    enregistrerLaDerniereConnexion: ({ userId }) => {
      enregistrements.push(userId)
      return Promise.resolve()
    },
  })
  await options.events?.signIn?.(connexion)
  return enregistrements
}

const utilisateur = {
  id: 'compte',
  email: 'mediateur@example.fr',
  emailVerified: null,
}

describe('événement de connexion de NextAuth', () => {
  it('enregistre la dernière connexion sur le compte créé à la première connexion', async () => {
    expect(await enregistrementsDe(connexionDe('compte-cree', true))).toEqual([
      'compte-cree',
    ])
  })

  it('enregistre la dernière connexion sur le compte existant à une connexion suivante', async () => {
    expect(
      await enregistrementsDe(connexionDe('compte-existant', false)),
    ).toEqual(['compte-existant'])
  })

  it('ne signale aucune erreur à la première connexion', async () => {
    const { signalees, signaler } = signaleurQuiGarde()
    const options = optionsAvec({ signaler })

    await options.events?.signIn?.(connexionDe('compte-cree', true))

    expect(signalees).toEqual([])
  })

  it('signale l’erreur quand l’enregistrement échoue', async () => {
    const { signalees, signaler } = signaleurQuiGarde()
    const echec = new Error('base indisponible')
    const options = optionsAvec({
      enregistrerLaDerniereConnexion: () => Promise.reject(echec),
      signaler,
    })

    await options.events?.signIn?.(connexionDe('compte', true))

    expect(signalees).toEqual([echec])
  })
})

describe('options de NextAuth', () => {
  it('envoie vers les pages de connexion de la Coop', () => {
    expect(optionsAvec().pages).toEqual({
      signIn: '/connexion',
      signOut: '/deconnexion',
      error: '/connexion/erreur',
      verifyRequest: '/connexion/verification',
    })
  })

  it('cherche la session par l’empreinte du jeton', async () => {
    const empreinteImpossible = new Error('empreinte impossible')
    const options = optionsAvec({
      empreinteDuJeton: () => {
        throw empreinteImpossible
      },
    })

    await expect(options.adapter?.getSessionAndUser?.('jeton')).rejects.toBe(
      empreinteImpossible,
    )
  })

  it('confie au moyen de connexion les services de la connexion', async () => {
    const options = optionsAvec({
      moyenDeConnexion: {
        fournisseurs: () => [],
        aLaConnexion: (services) => async () =>
          services.garderLIdToken === aucuneAction,
      },
    })

    expect(
      await options.callbacks?.signIn?.({ user: utilisateur, account: null }),
    ).toBe(true)
  })

  it('ajoute l’identifiant du compte à la session', async () => {
    const options = optionsAvec()

    expect(
      await options.callbacks?.session?.({
        session: {
          user: { id: '', name: 'Camille', email: utilisateur.email },
          expires: '2026-12-31T00:00:00.000Z',
        },
        user: utilisateur,
        token: {},
        newSession: undefined,
        trigger: 'update',
      }),
    ).toEqual({
      user: { id: 'compte', name: 'Camille', email: utilisateur.email },
      expires: '2026-12-31T00:00:00.000Z',
    })
  })
})
