import { describe, expect, it } from 'vitest'
import { avecLesEntetesDeSecurite } from '../politique-de-securite'
import { reponseAuHttp } from './refus-du-http'

const reponseDe = (adresse: string, protocole: string | null) =>
  reponseAuHttp({
    headers: new Headers({
      host: 'coop.example.fr',
      ...(protocole === null ? {} : { 'X-Forwarded-Proto': protocole }),
    }),
    requestUrl: new URL(adresse),
  })

describe('réponse à une requête arrivée en HTTP', () => {
  it("refuse l'API par un 426", () => {
    expect(
      reponseDe('http://coop.example.fr/api/v1/health', 'http')?.status,
    ).toBe(426)
  })

  it("ne redirige pas l'API", () => {
    expect(
      reponseDe('http://coop.example.fr/api/v1/health', 'http')?.headers.get(
        'Location',
      ),
    ).toBeNull()
  })

  it("refuse la racine de l'API", () => {
    expect(reponseDe('http://coop.example.fr/api/v1', 'http')?.status).toBe(426)
  })

  it("laisse passer l'API en HTTPS", () => {
    expect(
      reponseDe('https://coop.example.fr/api/v1/health', 'https'),
    ).toBeUndefined()
  })

  it("laisse passer l'API sans en-tête de protocole", () => {
    expect(
      reponseDe('https://coop.example.fr/api/v1/health', null),
    ).toBeUndefined()
  })

  it('redirige une page hors API par un 308', () => {
    expect(reponseDe('http://coop.example.fr/coop?a=1', 'http')?.status).toBe(
      308,
    )
  })

  it('redirige vers la même adresse en HTTPS', () => {
    expect(
      reponseDe('http://coop.example.fr/coop?a=1', 'http')?.headers.get(
        'Location',
      ),
    ).toBe('https://coop.example.fr/coop?a=1')
  })

  it("redirige une route qui ressemble à l'API sans en être", () => {
    expect(reponseDe('http://coop.example.fr/api/v10/x', 'http')?.status).toBe(
      308,
    )
  })

  it('laisse passer une page en HTTPS', () => {
    expect(reponseDe('https://coop.example.fr/coop', 'https')).toBeUndefined()
  })

  it('accepte les en-têtes de sécurité sur la redirection', () => {
    expect(
      avecLesEntetesDeSecurite(
        reponseDe('http://coop.example.fr/coop', 'http') ?? new Response(),
      ).headers.get('Strict-Transport-Security'),
    ).toBe('max-age=63072000')
  })

  it("accepte les en-têtes de sécurité sur le refus de l'API", () => {
    expect(
      avecLesEntetesDeSecurite(
        reponseDe('http://coop.example.fr/api/v1/health', 'http') ??
          new Response(),
      ).headers.get('X-Content-Type-Options'),
    ).toBe('nosniff')
  })
})
