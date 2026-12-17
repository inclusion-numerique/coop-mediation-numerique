import { describe, expect, it } from 'vitest'
import { empreinteDuJeton } from './empreinte-du-jeton.adapter'

describe('empreinte du jeton de session', () => {
  it('est la même pour un même jeton', () => {
    expect(empreinteDuJeton('jeton')).toBe(empreinteDuJeton('jeton'))
  })

  it('diffère d’un jeton à l’autre', () => {
    expect(empreinteDuJeton('jeton')).not.toBe(empreinteDuJeton('autre'))
  })

  it('suit SHA-256', () => {
    expect(empreinteDuJeton('abc')).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    )
  })

  it('ne se retrouve pas elle-même, une empreinte présentée comme jeton ne vaut rien', () => {
    expect(empreinteDuJeton(empreinteDuJeton('jeton'))).not.toBe(
      empreinteDuJeton('jeton'),
    )
  })
})
