import { describe, expect, it } from 'vitest'
import { createTestApiV1Request } from '@/libraries/json-api/create-test-api-v1-request'
import { JsonApiCursorPaginationQueryParamsValidation } from '@/libraries/json-api/cursor-pagination'
import { withQueryParams } from '@/libraries/json-api/with-query-params'

const requete = (url: string) => createTestApiV1Request({ url, method: 'GET' })

const corps = (resultat: unknown): Promise<unknown> =>
  resultat instanceof Response ? resultat.json() : Promise.resolve(resultat)

describe('paramètres de requête d’une route', () => {
  it('transmet les paramètres validés dans le contexte', async () => {
    expect(
      await withQueryParams(JsonApiCursorPaginationQueryParamsValidation)(
        {},
        requete('/api/v1/ressources?page[size]=10'),
      ),
    ).toEqual({ ctx: { queryParams: { page: { size: 10 } } } })
  })

  it('répond 400 à des paramètres invalides', async () => {
    expect(
      await withQueryParams(JsonApiCursorPaginationQueryParamsValidation)(
        {},
        requete('/api/v1/ressources?inconnu=1'),
      ),
    ).toHaveProperty('status', 400)
  })

  it('détaille l’erreur de validation dans la réponse', async () => {
    expect(
      await corps(
        await withQueryParams(JsonApiCursorPaginationQueryParamsValidation)(
          {},
          requete('/api/v1/ressources?inconnu=1'),
        ),
      ),
    ).toHaveProperty('error')
  })
})
