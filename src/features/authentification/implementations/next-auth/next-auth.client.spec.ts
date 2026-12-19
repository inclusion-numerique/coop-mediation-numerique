import { describe, expect, it } from 'vitest'
import { nextAuthOptions } from './next-auth.client'

const aucuneAction = async () => undefined

const optionsAvec = (
  enregistrerLaDerniereConnexion: (connexion: {
    userId: string
  }) => Promise<void>,
  signaler: (error: unknown) => void = () => undefined,
) =>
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
    enregistrerLaDerniereConnexion,
    signaler,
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
  const options = optionsAvec(async ({ userId }) => {
    enregistrements.push(userId)
  })
  await options.events?.signIn?.(connexion)
  return enregistrements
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
    const options = optionsAvec(aucuneAction, signaler)

    await options.events?.signIn?.(connexionDe('compte-cree', true))

    expect(signalees).toEqual([])
  })

  it('signale l’erreur quand l’enregistrement échoue', async () => {
    const { signalees, signaler } = signaleurQuiGarde()
    const echec = new Error('base indisponible')
    const options = optionsAvec(async () => {
      throw echec
    }, signaler)

    await options.events?.signIn?.(connexionDe('compte', true))

    expect(signalees).toEqual([echec])
  })
})
