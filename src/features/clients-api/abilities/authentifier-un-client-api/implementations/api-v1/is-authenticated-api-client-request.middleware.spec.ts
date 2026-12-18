import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'
import { ClientApiId, PorteeApi } from '@/features/clients-api/domain'
import { failure, success } from '@/libraries/result'
import { authentifierUnClientApi } from '../../domain/authentifier-un-client-api'
import { NonAuthentifie, NonAutorise } from '../../domain/errors'
import { isAuthenticatedApiClientRequest } from './is-authenticated-api-client-request.middleware'

const clientApiId = ClientApiId('a1b2c3d4-0000-4000-8000-000000000001')

const authentifier = authentifierUnClientApi({
  lireLeClientApiAAuthentifier: async () => ({
    id: clientApiId,
    portees: [PorteeApi('Activites')],
    validite: { debut: new Date('2020-01-01'), fin: null },
    secretHash: 'secret',
  }),
  verifierUnSecret: (secret, secretHash) => secret === secretHash,
})

const requete = (authorization: string | null) =>
  new NextRequest(
    'http://localhost/api/v1/activites',
    authorization === null ? {} : { headers: { authorization } },
  )

const authentification = (authorization: string | null) =>
  isAuthenticatedApiClientRequest(authentifier)(requete(authorization), [
    PorteeApi('Activites'),
  ])

describe('authentification d’une requête de client API', () => {
  it('authentifie le client dont l’identifiant et le secret suivent le schéma Bearer', async () => {
    expect(await authentification(`Bearer ${clientApiId}:secret`)).toEqual(
      success({ clientApiId }),
    )
  })

  it('transmet les permissions demandées', async () => {
    expect(
      await isAuthenticatedApiClientRequest(authentifier)(
        requete(`Bearer ${clientApiId}:secret`),
        [PorteeApi('Structures')],
      ),
    ).toEqual(failure(NonAutorise()))
  })

  it.each<{ cas: string; authorization: string | null }>([
    { cas: 'sans en-tête d’autorisation', authorization: null },
    {
      cas: 'avec un autre schéma',
      authorization: `Basic ${clientApiId}:secret`,
    },
    { cas: 'sans valeur après le schéma', authorization: 'Bearer' },
    { cas: 'sans secret', authorization: `Bearer ${clientApiId}` },
    { cas: 'avec un secret vide', authorization: `Bearer ${clientApiId}:` },
    { cas: 'sans identifiant', authorization: 'Bearer :secret' },
    {
      cas: 'avec un mauvais secret',
      authorization: `Bearer ${clientApiId}:autre`,
    },
    {
      cas: 'avec un identifiant qui n’est pas un UUID',
      authorization: 'Bearer client:secret',
    },
  ])('refuse une requête $cas', async ({ authorization }) => {
    expect(await authentification(authorization)).toEqual(
      failure(NonAuthentifie()),
    )
  })
})
