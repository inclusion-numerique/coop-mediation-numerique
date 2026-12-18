import { describe, expect, it } from 'vitest'
import { apiDisponible } from './etat-de-l-api.response'

describe('état de l’API', () => {
  it('se dit disponible', () => {
    expect(apiDisponible()).toEqual({ status: 'ok' })
  })
})
