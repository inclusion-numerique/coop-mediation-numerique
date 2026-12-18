import { describe, expect, it } from 'vitest'
import {
  pointsDeRapport,
  politiqueAppliquee,
  politiqueEnRapport,
  type ServicesDeLaPolitique,
} from './politique-de-securite'

const NONCE = 'bm9uY2UtZGUtdGVzdA=='

const SERVICES: ServicesDeLaPolitique = {
  production: true,
  proConnect: 'proconnect.example.fr',
  matomo: 'matomo.example.fr',
  sentryDsn: 'https://cle@sentry.example.fr/45',
  sentryEnvironment: 'production',
  serviceDAdresse: 'https://adresse.example.fr',
}

const SANS_SERVICE: ServicesDeLaPolitique = {
  production: false,
  proConnect: 'localhost:8443',
  serviceDAdresse: 'https://adresse.example.fr',
}

const RAPPORTS =
  'https://sentry.example.fr/api/45/security/?sentry_key=cle&sentry_environment=production'

const appliquee = politiqueAppliquee(SERVICES)

const enRapport = politiqueEnRapport(SERVICES, NONCE)

const directives = (politique: string): readonly string[] =>
  politique.split('; ')

describe('politique de sécurité appliquée', () => {
  it('autorise les scripts du site et de Matomo, en ligne et évalués', () => {
    expect(directives(appliquee)).toContain(
      "script-src 'self' https://matomo.example.fr 'unsafe-inline' 'unsafe-eval'",
    )
  })

  it('autorise par défaut le site, Matomo et Sentry', () => {
    expect(directives(appliquee)).toContain(
      "default-src 'self' https://matomo.example.fr https://sentry.example.fr",
    )
  })

  it('autorise les appels à ProConnect, Matomo, Sentry et au service d’adresse', () => {
    expect(directives(appliquee)).toContain(
      "connect-src 'self' https://proconnect.example.fr https://matomo.example.fr https://sentry.example.fr https://adresse.example.fr",
    )
  })

  it('autorise le cadre de refus de la mesure d’audience', () => {
    expect(directives(appliquee)).toContain(
      'frame-src https://matomo.example.fr',
    )
  })

  it('laisse Matomo afficher le site dans un cadre', () => {
    expect(directives(appliquee)).toContain(
      "frame-ancestors 'self' https://matomo.example.fr",
    )
  })

  it('passe les requêtes en HTTPS en production', () => {
    expect(directives(appliquee)).toContain('upgrade-insecure-requests')
  })

  it('envoie ses violations au projet Sentry', () => {
    expect(directives(appliquee)).toEqual(
      expect.arrayContaining([`report-uri ${RAPPORTS}`, 'report-to csp']),
    )
  })

  it('ne nomme aucun service et n’envoie aucun rapport quand aucun n’est configuré', () => {
    expect(directives(politiqueAppliquee(SANS_SERVICE))).toStrictEqual([
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "script-src-attr 'none'",
      "style-src 'self' https: 'unsafe-inline'",
      "img-src 'self' data: *",
      "object-src 'none'",
      "connect-src 'self' https://localhost:8443 https://adresse.example.fr",
      "worker-src 'self' blob:",
      "font-src 'self' https: data:",
      "frame-ancestors 'self'",
      "form-action 'self'",
      "base-uri 'self'",
    ])
  })
})

describe('politique de sécurité stricte, en rapport seulement', () => {
  it('n’autorise que les scripts qui portent le nonce de la requête, et ceux qu’ils chargent', () => {
    expect(directives(enRapport)).toContain(
      `script-src 'self' 'nonce-${NONCE}' 'strict-dynamic' https://matomo.example.fr`,
    )
  })

  it('n’autorise les images que du site, de Matomo et des données en ligne', () => {
    expect(directives(enRapport)).toContain(
      "img-src 'self' data: blob: https://matomo.example.fr",
    )
  })

  it('autorise le cadre de refus de la mesure d’audience', () => {
    expect(directives(enRapport)).toContain(
      'frame-src https://matomo.example.fr',
    )
  })

  it('autorise les mêmes appels que la politique appliquée', () => {
    expect(directives(enRapport)).toContain(
      "connect-src 'self' https://proconnect.example.fr https://matomo.example.fr https://sentry.example.fr https://adresse.example.fr",
    )
  })

  it('envoie ses violations au projet Sentry', () => {
    expect(directives(enRapport)).toEqual(
      expect.arrayContaining([`report-uri ${RAPPORTS}`, 'report-to csp']),
    )
  })

  it('ne demande pas le passage en HTTPS, qu’une politique en rapport ignore', () => {
    expect(directives(enRapport)).not.toContain('upgrade-insecure-requests')
  })

  it('admet l’évaluation hors production, dont React a besoin en développement', () => {
    expect(directives(politiqueEnRapport(SANS_SERVICE, NONCE))).toStrictEqual([
      "default-src 'self'",
      `script-src 'self' 'nonce-${NONCE}' 'strict-dynamic' 'unsafe-eval'`,
      "script-src-attr 'none'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "object-src 'none'",
      "connect-src 'self' https://localhost:8443 https://adresse.example.fr",
      "worker-src 'self' blob:",
      "font-src 'self' data:",
      "frame-ancestors 'self'",
      "form-action 'self'",
      "base-uri 'self'",
    ])
  })
})

describe('points de rapport', () => {
  it('nomment l’adresse de sécurité du projet Sentry', () => {
    expect(pointsDeRapport(SERVICES)).toBe(`csp="${RAPPORTS}"`)
  })

  it('n’existent pas sans DSN', () => {
    expect(pointsDeRapport({ ...SERVICES, sentryDsn: '' })).toBeNull()
  })

  it('n’existent pas hors production', () => {
    expect(pointsDeRapport({ ...SERVICES, production: false })).toBeNull()
  })

  it('ne portent pas d’environnement quand il n’y en a pas', () => {
    expect(pointsDeRapport({ ...SERVICES, sentryEnvironment: '' })).toBe(
      'csp="https://sentry.example.fr/api/45/security/?sentry_key=cle"',
    )
  })

  it('gardent le chemin d’un Sentry servi sous un préfixe', () => {
    expect(
      pointsDeRapport({
        ...SERVICES,
        sentryDsn: 'https://cle@example.fr/sentry/45',
      }),
    ).toBe(
      'csp="https://example.fr/sentry/api/45/security/?sentry_key=cle&sentry_environment=production"',
    )
  })

  it('n’existent pas pour un DSN illisible', () => {
    expect(
      pointsDeRapport({ ...SERVICES, sentryDsn: 'pas une adresse' }),
    ).toBeNull()
  })
})
