import { describe, expect, it } from 'vitest'
import { profilProConnect } from './profil-proconnect.transfer'

describe('profil ProConnect lu dans les revendications de userinfo', () => {
  it('lit le profil porté par les revendications', () => {
    expect(
      profilProConnect({
        sub: 'agent-1',
        email: 'lea.martin@example.com',
        given_name: 'Léa',
        usual_name: 'Martin',
        phone_number: '0601020304',
        siret: '13002603200016',
      }),
    ).toMatchObject({
      sub: 'agent-1',
      email: 'lea.martin@example.com',
      given_name: 'Léa',
      usual_name: 'Martin',
      phone_number: '0601020304',
      siret: '13002603200016',
    })
  })

  it('rend absents le téléphone et le SIRET que les revendications ne portent pas', () => {
    expect(
      profilProConnect({
        sub: 'agent-1',
        email: 'lea.martin@example.com',
        given_name: 'Léa',
        usual_name: 'Martin',
      }),
    ).toMatchObject({ phone_number: null, siret: null })
  })

  it('refuse des revendications qui ne portent pas de profil', () => {
    expect(() => profilProConnect({ sub: 'agent-1' })).toThrow()
  })
})
