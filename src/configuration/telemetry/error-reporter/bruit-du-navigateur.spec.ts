import * as Sentry from '@sentry/nextjs'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { BRUIT_DU_NAVIGATEUR } from './bruit-du-navigateur'

const envois: string[] = []

const transport: NonNullable<Parameters<typeof Sentry.init>[0]>['transport'] =
  () => ({
    send: (enveloppe: unknown) => {
      envois.push(JSON.stringify(enveloppe))
      return Promise.resolve({})
    },
    flush: async () => true,
  })

const envoye = () => envois.join('\n')

const erreur = (type: string, valeur: string, fichier?: string) => ({
  exception: {
    values: [
      {
        type,
        value: valeur,
        ...(fichier && {
          stacktrace: { frames: [{ filename: fichier, function: 'f' }] },
        }),
      },
    ],
  },
})

const ERREURS = [
  erreur('Error', 'func sseError not found', 'https://coop.test/inpage.js'),
  erreur(
    'TypeError',
    "Cannot read properties of undefined (reading 'M_ID')",
    'https://coop.test/executors/200.js',
  ),
  erreur('Error', 'ResizeObserver loop limit exceeded'),
  erreur('Error', 'TEMOINCHROME', 'chrome-extension://abc/contenu.js'),
  erreur('Error', 'TEMOINFIREFOX', 'moz-extension://abc/contenu.js'),
  erreur('Error', 'TEMOINSAFARI', 'safari-web-extension://abc/contenu.js'),
  erreur('Error', 'TEMOINMASQUE', 'webkit-masked-url://hidden/'),
  erreur('Error', 'TEMOINCOOP', 'https://coop.test/_next/static/chunks/a.js'),
  erreur(
    'UnrecognizedActionError',
    'Server Action "7f" was not found on the server.',
    'https://nextjs.org/docs/messages/failed-to-find-server-action',
  ),
  erreur('Error', 'Wrong assertion encountered'),
]

beforeAll(async () => {
  Sentry.init({
    dsn: 'https://cle@sentry.test/1',
    ...BRUIT_DU_NAVIGATEUR,
    transport,
  })
  ERREURS.map((evenement) => Sentry.captureEvent(evenement))
  await Sentry.flush(2000)
})

afterAll(async () => {
  await Sentry.close()
})

describe('bruit du navigateur écarté de Sentry', () => {
  it.each([
    ['l’erreur sseError injectée par une extension', 'sseError'],
    ['l’erreur M_ID injectée par une extension', 'M_ID'],
    ['la boucle de ResizeObserver', 'ResizeObserver'],
    ['une erreur levée par une extension de Chrome', 'TEMOINCHROME'],
    ['une erreur levée par une extension de Firefox', 'TEMOINFIREFOX'],
    ['une erreur levée par une extension de Safari', 'TEMOINSAFARI'],
    ['une erreur levée par un script masqué par Safari', 'TEMOINMASQUE'],
  ])('n’envoie pas %s', (_, temoin) => {
    expect(envoye()).not.toContain(temoin)
  })

  it.each([
    ['une erreur de la Coop', 'TEMOINCOOP'],
    ['une action serveur introuvable', 'UnrecognizedActionError'],
    ['une assertion de react-dsfr', 'Wrong assertion encountered'],
  ])('envoie toujours %s', (_, attendu) => {
    expect(envoye()).toContain(attendu)
  })
})
