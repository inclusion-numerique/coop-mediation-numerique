import { describe, expect, it } from 'vitest'
import { algorithmeDeSignature } from './algorithme-de-signature.transfer'

const enBase64Url = (contenu: object): string =>
  Buffer.from(JSON.stringify(contenu)).toString('base64url')

const jetonSigneEn = (alg: string): string =>
  `${enBase64Url({ alg, typ: 'JWT' })}.${enBase64Url({ sub: 'agent-1' })}.signature`

describe('algorithme de signature lu dans l’en-tête du jeton', () => {
  it('lit RS256 dans l’en-tête', () => {
    expect(algorithmeDeSignature(jetonSigneEn('RS256'))).toBe('RS256')
  })

  it('lit ES256 dans l’en-tête', () => {
    expect(algorithmeDeSignature(jetonSigneEn('ES256'))).toBe('ES256')
  })

  it('lit l’en-tête même quand la charge n’est pas du JSON', () => {
    expect(
      algorithmeDeSignature(
        `${enBase64Url({ alg: 'RS256', typ: 'JWT' })}.bm90LWpzb24.signature`,
      ),
    ).toBe('RS256')
  })

  it('dit illisible quand l’en-tête n’est pas du JSON', () => {
    expect(algorithmeDeSignature('bm90LWpzb24.e30.signature')).toBe('illisible')
  })

  it('dit illisible pour ce qui n’est pas un jeton', () => {
    expect(algorithmeDeSignature('pas un jeton')).toBe('illisible')
  })
})
