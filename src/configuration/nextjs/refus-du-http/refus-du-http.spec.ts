import { describe, expect, it } from 'vitest'
import { reponseAuHttp } from './refus-du-http'

const reponseDe = (adresse: string) =>
  reponseAuHttp({
    httpsBase: 'https://coop.example.fr',
    requestUrl: new URL(adresse),
  })

describe('réponse à une requête arrivée en HTTP', () => {
  it("refuse l'API par un 426", () => {
    expect(reponseDe('http://coop.example.fr/api/v1/health').status).toBe(426)
  })

  it("ne redirige pas l'API", () => {
    expect(
      reponseDe('http://coop.example.fr/api/v1/health').headers.get('Location'),
    ).toBeNull()
  })

  it("refuse la racine de l'API", () => {
    expect(reponseDe('http://coop.example.fr/api/v1').status).toBe(426)
  })

  it('redirige une page hors API par un 308', () => {
    expect(reponseDe('http://coop.example.fr/coop?a=1').status).toBe(308)
  })

  it('redirige vers la même adresse en HTTPS', () => {
    expect(
      reponseDe('http://coop.example.fr/coop?a=1').headers.get('Location'),
    ).toBe('https://coop.example.fr/coop?a=1')
  })

  it("redirige une route qui ressemble à l'API sans en être", () => {
    expect(reponseDe('http://coop.example.fr/api/v10/x').status).toBe(308)
  })
})
