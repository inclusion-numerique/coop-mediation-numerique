import { describe, expect, it } from 'vitest'
import { variablesDeSentry } from './variables-de-sentry'

describe('variables de Sentry ajoutées au build', () => {
  it('nomme l’environnement de la production pour Sentry', () => {
    expect(variablesDeSentry({ namespace: 'main', local: false })).toEqual([
      { name: 'NEXT_PUBLIC_SENTRY_ENVIRONMENT', value: 'main' },
    ])
  })

  it('nomme l’environnement dev pour Sentry', () => {
    expect(variablesDeSentry({ namespace: 'dev', local: false })).toEqual([
      { name: 'NEXT_PUBLIC_SENTRY_ENVIRONMENT', value: 'dev' },
    ])
  })

  it('retire le DSN d’une preview', () => {
    expect(
      variablesDeSentry({ namespace: 'feat-abcqwerty', local: false }),
    ).toEqual([{ name: 'NEXT_PUBLIC_SENTRY_DSN', value: '' }])
  })

  it('retire le DSN d’un build local', () => {
    expect(variablesDeSentry({ namespace: 'main', local: true })).toEqual([
      { name: 'NEXT_PUBLIC_SENTRY_DSN', value: '' },
    ])
  })
})
