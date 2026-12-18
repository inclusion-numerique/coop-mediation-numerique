import { describe, expect, it } from 'vitest'
import { environnementOutillage } from './outillage'

const CLE_DE_32_OCTETS = Buffer.alloc(32, 7).toString('base64')

describe('environnement de l’outillage', () => {
  it('reprend l’identifiant du déploiement', () => {
    expect(
      environnementOutillage({ NEXT_DEPLOYMENT_ID: '0718224e8' })
        .NEXT_DEPLOYMENT_ID,
    ).toBe('0718224e8')
  })

  it('accepte une clé de chiffrement des actions de 32 octets en base64', () => {
    expect(
      environnementOutillage({
        NEXT_SERVER_ACTIONS_ENCRYPTION_KEY: CLE_DE_32_OCTETS,
      }).NEXT_SERVER_ACTIONS_ENCRYPTION_KEY,
    ).toBe(CLE_DE_32_OCTETS)
  })

  it('refuse une clé de chiffrement des actions qui n’a pas la longueur d’une clé AES', () => {
    expect(() =>
      environnementOutillage({
        NEXT_SERVER_ACTIONS_ENCRYPTION_KEY: Buffer.alloc(20).toString('base64'),
      }),
    ).toThrow()
  })

  it('refuse une clé de chiffrement des actions qui n’est pas en base64', () => {
    expect(() =>
      environnementOutillage({
        NEXT_SERVER_ACTIONS_ENCRYPTION_KEY: 'pas une clé',
      }),
    ).toThrow()
  })
})
