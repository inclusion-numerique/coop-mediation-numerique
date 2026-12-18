import { describe, expect, it } from 'vitest'
import { aiguillerNotificationWebhook } from './aiguiller-notification-webhook'
import { EvenementWebhook } from './evenement-webhook'

const etatDu = new Date('2026-11-30T10:00:00.000Z')

const aiguillerSansUsager = aiguillerNotificationWebhook<unknown>({
  traiterRdv: async (notification) => notification,
  traiterUsager: async () => 'usager',
  journaliser: () => undefined,
})

const aiguillerSansRdv = aiguillerNotificationWebhook<unknown>({
  traiterRdv: async () => 'rendez-vous',
  traiterUsager: async (notification) => notification,
  journaliser: () => undefined,
})

const journalEnPanne = (): never => {
  throw new Error('journal en panne')
}

const aiguillerSansJournal = aiguillerNotificationWebhook<unknown>({
  traiterRdv: async () => 'rendez-vous',
  traiterUsager: async () => 'usager',
  journaliser: journalEnPanne,
})

describe('aiguillerNotificationWebhook', () => {
  it('confie une notification de rendez-vous au traitement des rendez-vous', async () => {
    expect(
      await aiguillerSansUsager({
        _tag: 'rdv',
        evenement: EvenementWebhook('created'),
        donnees: { modele: 'rdv' },
        etatDu,
        modifieLe: null,
      }),
    ).toStrictEqual({
      evenement: EvenementWebhook('created'),
      donnees: { modele: 'rdv' },
      etatDu,
      modifieLe: null,
    })
  })

  it('confie une notification d’usager au traitement des usagers', async () => {
    expect(
      await aiguillerSansRdv({
        _tag: 'usager',
        evenement: EvenementWebhook('updated'),
        donnees: { modele: 'usager' },
        etatDu,
        modifieLe: null,
      }),
    ).toStrictEqual({
      evenement: EvenementWebhook('updated'),
      donnees: { modele: 'usager' },
      etatDu,
      modifieLe: null,
    })
  })

  it('ne confie une notification ignorée à aucun traitement', async () => {
    expect(
      await aiguillerSansRdv({ _tag: 'ignoree', modele: 'agent' }),
    ).toBeNull()
  })

  it('ne confie une notification sans date à aucun traitement', async () => {
    expect(
      await aiguillerSansRdv({ _tag: 'nonDatee', modele: 'Rdv' }),
    ).toBeNull()
  })

  it('journalise une notification ignorée', () => {
    expect(() =>
      aiguillerSansJournal({ _tag: 'ignoree', modele: 'agent' }),
    ).toThrow('journal en panne')
  })

  it('journalise une notification sans date', () => {
    expect(() =>
      aiguillerSansJournal({ _tag: 'nonDatee', modele: 'Rdv' }),
    ).toThrow('journal en panne')
  })

  it('journalise une notification confiée à un traitement', () => {
    expect(() =>
      aiguillerSansJournal({
        _tag: 'rdv',
        evenement: EvenementWebhook('created'),
        donnees: { modele: 'rdv' },
        etatDu,
        modifieLe: null,
      }),
    ).toThrow('journal en panne')
  })
})
