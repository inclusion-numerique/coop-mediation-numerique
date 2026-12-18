import {
  createHmac,
  generateKeyPairSync,
  type KeyObject,
  sign,
} from 'node:crypto'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { Issuer, type TokenSet } from 'openid-client'
import { describe, expect, it } from 'vitest'
import { reglagesDuClientProConnect } from './client-proconnect.params'

const CLIENT_ID = 'coop'
const CLIENT_SECRET = 'secret-du-client'
const RETOUR = 'https://coop.example/api/auth/callback/proconnect'
const STATE = 'state-attendu'
const NONCE = 'nonce-attendu'

const cleDeProConnect = generateKeyPairSync('rsa', { modulusLength: 2048 })
const autreCle = generateKeyPairSync('rsa', { modulusLength: 2048 })

const base64url = (contenu: string | Buffer): string =>
  Buffer.from(contenu).toString('base64url')

const signeEnRs256 = (cle: KeyObject, charge: object): string => {
  const entete = base64url(
    JSON.stringify({ alg: 'RS256', typ: 'JWT', kid: 'proconnect' }),
  )
  const corps = base64url(JSON.stringify(charge))
  const signature = sign(
    'sha256',
    Buffer.from(`${entete}.${corps}`),
    cle,
  ).toString('base64url')
  return `${entete}.${corps}.${signature}`
}

const signeEnHs256 = (charge: object): string => {
  const entete = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const corps = base64url(JSON.stringify(charge))
  const signature = createHmac('sha256', CLIENT_SECRET)
    .update(`${entete}.${corps}`)
    .digest('base64url')
  return `${entete}.${corps}.${signature}`
}

type Reponses = {
  readonly idToken: (issuer: string) => string
  readonly userinfo: (issuer: string) => string
}

const revendications = (issuer: string) => {
  const maintenant = Math.floor(Date.now() / 1000)
  return {
    iss: issuer,
    aud: CLIENT_ID,
    sub: 'agent-1',
    iat: maintenant,
    exp: maintenant + 60,
  }
}

const idTokenValide = (issuer: string): string =>
  signeEnRs256(cleDeProConnect.privateKey, {
    ...revendications(issuer),
    nonce: NONCE,
  })

const userinfoValide = (issuer: string): string =>
  signeEnRs256(cleDeProConnect.privateKey, {
    ...revendications(issuer),
    email: 'lea.martin@example.com',
  })

const repondreEnTantQueProConnect = <T>(
  reponses: Reponses,
  echange: (client: InstanceType<Issuer['Client']>) => Promise<T>,
): Promise<T> => {
  const serveur = createServer((requete, reponse) => {
    const issuer = `http://localhost:${(serveur.address() as AddressInfo).port}`
    const jwks = {
      keys: [
        {
          ...cleDeProConnect.publicKey.export({ format: 'jwk' }),
          kid: 'proconnect',
          alg: 'RS256',
          use: 'sig',
        },
      ],
    }
    const corps = {
      '/jwks': () => JSON.stringify(jwks),
      '/token': () =>
        JSON.stringify({
          access_token: 'jeton-d-acces',
          token_type: 'Bearer',
          expires_in: 60,
          id_token: reponses.idToken(issuer),
        }),
      '/userinfo': () => reponses.userinfo(issuer),
    }[requete.url ?? '']
    reponse.writeHead(corps ? 200 : 404, {
      'content-type':
        requete.url === '/userinfo' ? 'application/jwt' : 'application/json',
    })
    reponse.end(corps?.())
  })

  return new Promise<T>((resoudre, rejeter) => {
    serveur.listen(0, () => {
      const issuer = `http://localhost:${(serveur.address() as AddressInfo).port}`
      const client = new new Issuer({
        issuer,
        token_endpoint: `${issuer}/token`,
        userinfo_endpoint: `${issuer}/userinfo`,
        jwks_uri: `${issuer}/jwks`,
      }).Client({
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        redirect_uris: [RETOUR],
        ...reglagesDuClientProConnect,
      })
      echange(client)
        .then(resoudre, rejeter)
        .finally(() => serveur.close())
    })
  })
}

const retourDeProConnect = (
  reponses: Partial<Reponses>,
  attendu: { readonly state: string; readonly nonce: string } = {
    state: STATE,
    nonce: NONCE,
  },
): Promise<TokenSet> =>
  repondreEnTantQueProConnect(
    { idToken: idTokenValide, userinfo: userinfoValide, ...reponses },
    (client) =>
      client.callback(RETOUR, { code: 'code', state: STATE }, attendu),
  )

const profilDeProConnect = (reponses: Partial<Reponses>): Promise<unknown> =>
  repondreEnTantQueProConnect(
    { idToken: idTokenValide, userinfo: userinfoValide, ...reponses },
    async (client) =>
      client.userinfo(
        await client.callback(
          RETOUR,
          { code: 'code', state: STATE },
          { state: STATE, nonce: NONCE },
        ),
      ),
  )

describe('réglages du client ProConnect', () => {
  it('accepte un id_token signé par ProConnect et porteur du nonce attendu', async () => {
    expect((await retourDeProConnect({})).claims().sub).toBe('agent-1')
  })

  it('refuse un id_token signé par une autre clé', async () => {
    await expect(
      retourDeProConnect({
        idToken: (issuer) =>
          signeEnRs256(autreCle.privateKey, {
            ...revendications(issuer),
            nonce: NONCE,
          }),
      }),
    ).rejects.toThrow()
  })

  it('refuse un id_token signé avec le secret du client', async () => {
    await expect(
      retourDeProConnect({
        idToken: (issuer) =>
          signeEnHs256({ ...revendications(issuer), nonce: NONCE }),
      }),
    ).rejects.toThrow()
  })

  it('refuse un id_token porteur d’un autre nonce', async () => {
    await expect(
      retourDeProConnect({}, { state: STATE, nonce: 'autre-nonce' }),
    ).rejects.toThrow()
  })

  it('refuse un id_token émis pour une autre application', async () => {
    await expect(
      retourDeProConnect({
        idToken: (issuer) =>
          signeEnRs256(cleDeProConnect.privateKey, {
            ...revendications(issuer),
            aud: 'autre-application',
            nonce: NONCE,
          }),
      }),
    ).rejects.toThrow()
  })

  it('refuse un retour dont le state ne concorde pas', async () => {
    await expect(
      retourDeProConnect({}, { state: 'autre-state', nonce: NONCE }),
    ).rejects.toThrow()
  })

  it('lit le profil signé par ProConnect', async () => {
    expect(await profilDeProConnect({})).toMatchObject({
      email: 'lea.martin@example.com',
    })
  })

  it('refuse un profil signé par une autre clé', async () => {
    await expect(
      profilDeProConnect({
        userinfo: (issuer) =>
          signeEnRs256(autreCle.privateKey, {
            ...revendications(issuer),
            email: 'intrus@example.com',
          }),
      }),
    ).rejects.toThrow()
  })
})
