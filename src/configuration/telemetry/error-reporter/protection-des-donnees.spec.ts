import {
  addBreadcrumb,
  captureException,
  close,
  flush,
  init,
  startSpan,
  withIsolationScope,
} from '@sentry/nextjs'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { PROTECTION_DES_DONNEES } from './protection-des-donnees'

const requete = {
  method: 'POST',
  url: 'https://coop.test/coop/mes-beneficiaires?recherche=NOMCHERCHE',
  query_string: 'recherche=NOMCHERCHE',
  cookies: { preference: 'COOKIETEMOIN' },
  headers: {
    'user-agent': 'Navigateur',
    referer: 'https://coop.test/coop/mes-activites/cra?v=NOTETEMOIN',
    'x-forwarded-for': '203.0.113.7',
  },
  data: '{"prenom":"PRENOMTEMOIN"}',
}

const ATTRIBUTS_DE_TRACE = {
  'url.full': 'https://coop.test/coop/cra?v=SPANTEMOIN',
  'url.query': 'v=SPANTEMOIN',
}

const ERREUR = 'Échec de https://coop.test/api?nom=MESSAGE en base'

const envois: string[] = []

const transport: NonNullable<Parameters<typeof init>[0]>['transport'] = () => ({
  send: (enveloppe: unknown) => {
    envois.push(JSON.stringify(enveloppe))
    return Promise.resolve({})
  },
  flush: async () => true,
})

const envoye = () => envois.join('\n')

beforeAll(async () => {
  init({
    dsn: 'https://cle@sentry.test/1',
    tracesSampleRate: 1,
    ...PROTECTION_DES_DONNEES,
    transport,
  })

  await withIsolationScope((portee) => {
    portee.setSDKProcessingMetadata({
      normalizedRequest: requete,
      ipAddress: '203.0.113.7',
    })
    addBreadcrumb({
      category: 'navigation',
      data: { from: '/coop', to: '/coop/cra?v=FILDARIANE' },
    })
    portee.setContext('nextjs', { request_path: '/coop/cra?v=CONTEXTE' })
    portee.setContext('page', {
      adresse: 'https://coop.test/invitations/CODEINVITATION/refuser',
    })
    startSpan(
      {
        name: 'GET /coop/cra',
        attributes: ATTRIBUTS_DE_TRACE,
      },
      () => captureException(new Error(ERREUR)),
    )
  })
  await flush(2000)
})

afterAll(async () => {
  await close()
})

describe('protection des données envoyées à Sentry', () => {
  it.each([
    ['le corps de la requête', 'PRENOMTEMOIN'],
    ['les paramètres de l’adresse', 'NOMCHERCHE'],
    ['les cookies', 'COOKIETEMOIN'],
    ['la page d’origine', 'NOTETEMOIN'],
    ['l’adresse IP', '203.0.113.7'],
    ['les paramètres du fil d’Ariane', 'FILDARIANE'],
    ['les paramètres des contextes', 'CONTEXTE'],
    ['les paramètres des traces', 'SPANTEMOIN'],
    ['les paramètres cités dans un message d’erreur', 'MESSAGE'],
    ['le code d’une invitation', 'CODEINVITATION'],
  ])('n’envoie pas %s', (_, temoin) => {
    expect(envoye()).not.toContain(temoin)
  })

  it.each([
    ['le message de l’erreur', 'Échec de https://coop.test/api en base'],
    ['le chemin de la page', 'https://coop.test/coop/mes-beneficiaires'],
    ['la méthode', 'POST'],
    ['la trace', 'GET /coop/cra'],
  ])('envoie toujours %s', (_, attendu) => {
    expect(envoye()).toContain(attendu)
  })
})
