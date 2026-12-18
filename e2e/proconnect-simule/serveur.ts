import { generateKeyPairSync, randomUUID, sign } from 'node:crypto'
import { readFileSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { createServer } from 'node:https'
import identite from './identite.json' with { type: 'json' }

const port = Number(process.env['PROCONNECT_SIMULE_PORT'] ?? 8443)
const origine = `https://localhost:${port}`
const issuer = `${origine}/api/v2`
const cle = generateKeyPairSync('rsa', { modulusLength: 2048 })
const KID = 'proconnect-simule'
const nonces = new Map<string, string>()
const clientsDesJetons = new Map<string, string>()

const base64url = (contenu: string | Buffer): string =>
  Buffer.from(contenu).toString('base64url')

const jwt = (charge: Record<string, unknown>): string => {
  const entete = base64url(
    JSON.stringify({ alg: 'RS256', typ: 'JWT', kid: KID }),
  )
  const corps = base64url(JSON.stringify(charge))
  const signature = sign(
    'sha256',
    Buffer.from(`${entete}.${corps}`),
    cle.privateKey,
  ).toString('base64url')
  return `${entete}.${corps}.${signature}`
}

const repondreEnJson = (reponse: ServerResponse, contenu: object) => {
  reponse.writeHead(200, { 'content-type': 'application/json' })
  reponse.end(JSON.stringify(contenu))
}

const decrireLeFournisseur = (reponse: ServerResponse) =>
  repondreEnJson(reponse, {
    issuer,
    authorization_endpoint: `${issuer}/authorize`,
    token_endpoint: `${issuer}/token`,
    userinfo_endpoint: `${issuer}/userinfo`,
    jwks_uri: `${issuer}/jwks`,
    end_session_endpoint: `${issuer}/session/end`,
    response_types_supported: ['code'],
    subject_types_supported: ['public'],
    id_token_signing_alg_values_supported: ['RS256'],
    userinfo_signing_alg_values_supported: ['RS256'],
    token_endpoint_auth_methods_supported: ['client_secret_post'],
    authorization_response_iss_parameter_supported: true,
  })

const publierLesCles = (reponse: ServerResponse) =>
  repondreEnJson(reponse, {
    keys: [
      {
        ...cle.publicKey.export({ format: 'jwk' }),
        kid: KID,
        alg: 'RS256',
        use: 'sig',
      },
    ],
  })

const revendications = (clientId: string) => {
  const maintenant = Math.floor(Date.now() / 1000)
  return {
    ...identite,
    iss: issuer,
    aud: clientId,
    iat: maintenant,
    exp: maintenant + 3600,
  }
}

const corpsDe = (requete: IncomingMessage): Promise<URLSearchParams> =>
  new Promise((resoudre) => {
    const morceaux: Buffer[] = []
    requete.on('data', (morceau: Buffer) => morceaux.push(morceau))
    requete.on('end', () =>
      resoudre(new URLSearchParams(Buffer.concat(morceaux).toString())),
    )
  })

const rediriger = (reponse: ServerResponse, vers: URL) => {
  reponse.writeHead(302, { location: vers.toString() })
  reponse.end()
}

const autoriser = (parametres: URLSearchParams, reponse: ServerResponse) => {
  const retour = new URL(parametres.get('redirect_uri') ?? '')
  const code = randomUUID()
  nonces.set(code, parametres.get('nonce') ?? '')
  retour.searchParams.set('code', code)
  retour.searchParams.set('state', parametres.get('state') ?? '')
  retour.searchParams.set('iss', issuer)
  rediriger(reponse, retour)
}

const delivrerLesJetons = async (
  requete: IncomingMessage,
  reponse: ServerResponse,
) => {
  const corps = await corpsDe(requete)
  const clientId = corps.get('client_id') ?? ''
  const accessToken = randomUUID()
  clientsDesJetons.set(accessToken, clientId)
  repondreEnJson(reponse, {
    access_token: accessToken,
    refresh_token: randomUUID(),
    token_type: 'Bearer',
    expires_in: 3600,
    scope: 'openid given_name usual_name email phone siret',
    id_token: jwt({
      ...revendications(clientId),
      nonce: nonces.get(corps.get('code') ?? '') ?? '',
    }),
  })
}

const decrireLUtilisateur = (
  requete: IncomingMessage,
  reponse: ServerResponse,
) => {
  const accessToken = (requete.headers.authorization ?? '').replace(
    'Bearer ',
    '',
  )
  reponse.writeHead(200, { 'content-type': 'application/jwt' })
  reponse.end(jwt(revendications(clientsDesJetons.get(accessToken) ?? '')))
}

const terminerLaSession = (
  parametres: URLSearchParams,
  reponse: ServerResponse,
) => {
  const state = parametres.get('state') ?? ''
  const estIdentifiee =
    parametres.has('id_token_hint') || parametres.has('client_id')

  if (state.length < 32 || !estIdentifiee) {
    reponse.writeHead(400)
    reponse.end()
    return
  }

  const retour = new URL(parametres.get('post_logout_redirect_uri') ?? '')
  retour.searchParams.set('state', state)
  rediriger(reponse, retour)
}

const repondre = (requete: IncomingMessage, reponse: ServerResponse) => {
  const url = new URL(requete.url ?? '/', origine)
  const route = `${requete.method} ${url.pathname}`

  if (route === 'GET /api/v2/.well-known/openid-configuration') {
    return decrireLeFournisseur(reponse)
  }
  if (route === 'GET /api/v2/jwks') {
    return publierLesCles(reponse)
  }
  if (route === 'GET /api/v2/authorize') {
    return autoriser(url.searchParams, reponse)
  }
  if (route === 'POST /api/v2/token') {
    return delivrerLesJetons(requete, reponse)
  }
  if (route === 'GET /api/v2/userinfo') {
    return decrireLUtilisateur(requete, reponse)
  }
  if (route === 'GET /api/v2/session/end') {
    return terminerLaSession(url.searchParams, reponse)
  }

  reponse.writeHead(404)
  reponse.end()
}

createServer(
  {
    cert: readFileSync(process.env['PROCONNECT_SIMULE_CERTIFICAT'] ?? ''),
    key: readFileSync(process.env['PROCONNECT_SIMULE_CLE'] ?? ''),
  },
  repondre,
).listen(port, () => process.stdout.write(`ProConnect simulé sur ${origine}\n`))
