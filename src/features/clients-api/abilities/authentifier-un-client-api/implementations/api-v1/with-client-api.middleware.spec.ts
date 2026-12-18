import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'
import { ClientApiId, PorteeApi } from '@/features/clients-api/domain'
import { authentifierUnClientApi } from '../../domain/authentifier-un-client-api'
import { withClientApi } from './with-client-api.middleware'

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

const enPanne = authentifierUnClientApi({
  lireLeClientApiAAuthentifier: async () => {
    throw new Error('base injoignable')
  },
  verifierUnSecret: () => true,
})

const requete = (authorization: string) =>
  new NextRequest('http://localhost/api/v1/activites', {
    headers: { authorization },
  })

const reponse = async (issue: object | Response) =>
  issue instanceof Response
    ? {
        statut: issue.status,
        corps: await issue.json(),
        schema: issue.headers.get('WWW-Authenticate'),
      }
    : issue

describe('accès d’un client API à une route', () => {
  it('laisse passer un client authentifié et autorisé', async () => {
    expect(
      await reponse(
        await withClientApi(authentifier)([PorteeApi('Activites')])(
          {},
          requete(`Bearer ${clientApiId}:secret`),
        ),
      ),
    ).toEqual({ ctx: {} })
  })

  it('répond 401 avec le schéma attendu à un client non authentifié', async () => {
    expect(
      await reponse(
        await withClientApi(authentifier)([PorteeApi('Activites')])(
          {},
          requete(`Bearer ${clientApiId}:autre`),
        ),
      ),
    ).toEqual({
      statut: 401,
      corps: { error: 'Unauthorized' },
      schema: 'Bearer',
    })
  })

  it('répond 403 à un client qui n’a pas la permission', async () => {
    expect(
      await reponse(
        await withClientApi(authentifier)([PorteeApi('Structures')])(
          {},
          requete(`Bearer ${clientApiId}:secret`),
        ),
      ),
    ).toEqual({ statut: 403, corps: { error: 'Forbidden' }, schema: null })
  })

  it('répond 401 quand l’authentification échoue sur une erreur', async () => {
    expect(
      await reponse(
        await withClientApi(enPanne)([PorteeApi('Activites')])(
          {},
          requete(`Bearer ${clientApiId}:secret`),
        ),
      ),
    ).toEqual({
      statut: 401,
      corps: { error: 'Unauthorized' },
      schema: 'Bearer',
    })
  })
})
