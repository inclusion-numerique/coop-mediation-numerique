import { describe, expect, it } from 'vitest'
import { verifySecret } from './hash-secret.adapter'
import { nouveauSecret } from './secret.adapter'

describe('nouveau secret', () => {
  it('donne un secret et l’empreinte qui le vérifie', () => {
    const { secret, secretHash } = nouveauSecret()
    expect(verifySecret(secret, secretHash)).toBe(true)
  })
})
