import { describe, expect, it } from 'vitest'
import { ServerActionError, ServerActionSuccess } from './result'

describe('résultat d’une action', () => {
  it('porte la donnée d’un succès', () => {
    expect(ServerActionSuccess('Piaf')).toEqual({ success: true, data: 'Piaf' })
  })

  it('porte telle quelle la donnée nulle d’un succès', () => {
    expect(ServerActionSuccess(null)).toStrictEqual({
      success: true,
      data: null,
    })
  })

  it('porte le code d’un échec', () => {
    expect(ServerActionError('NonConnecte')).toEqual({
      success: false,
      error: { code: 'NonConnecte' },
    })
  })
})
