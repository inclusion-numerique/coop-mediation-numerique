import { describe, expect, it } from 'vitest'
import { ServerActionError, ServerActionSuccess } from './result'

describe('résultat d’une action', () => {
  it('porte la donnée d’un succès', () => {
    expect(ServerActionSuccess('Piaf')).toEqual({ success: true, data: 'Piaf' })
  })

  it('ne porte aucune donnée pour un succès nul', () => {
    expect(ServerActionSuccess(null)).toStrictEqual({
      success: true,
      data: undefined,
    })
  })

  it('porte le code d’un échec', () => {
    expect(ServerActionError('NonConnecte')).toEqual({
      success: false,
      error: { code: 'NonConnecte' },
    })
  })
})
