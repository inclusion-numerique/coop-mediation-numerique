import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { withApiV1Errors } from './with-api-v1-errors.middleware'

const reponse = async (issue: Response) => ({
  statut: issue.status,
  corps: await issue.json(),
})

const erreurDeSaisie = z.object({ id: z.guid('Identifiant invalide') })

describe('erreurs de l’API v1', () => {
  it('rend la réponse de la route quand elle aboutit', async () => {
    expect(
      await reponse(
        await withApiV1Errors(async () => Response.json({ data: [] }))({}),
      ),
    ).toEqual({ statut: 200, corps: { data: [] } })
  })

  it('répond 400 avec le premier message d’une saisie invalide', async () => {
    expect(
      await reponse(
        await withApiV1Errors(() =>
          Promise.resolve({ id: 'inconnu' }).then((saisie) => {
            erreurDeSaisie.parse(saisie)
            return Response.json({})
          }),
        )({}),
      ),
    ).toEqual({ statut: 400, corps: { error: 'Identifiant invalide' } })
  })

  it('répond 400 avec le message d’une erreur de saisie sans détail', async () => {
    expect(
      await reponse(
        await withApiV1Errors(() => Promise.reject(new z.ZodError([])))({}),
      ),
    ).toEqual({ statut: 400, corps: { error: '[]' } })
  })

  it('répond 500 sans détail à toute autre erreur', async () => {
    expect(
      await reponse(
        await withApiV1Errors(() =>
          Promise.reject(new Error('base injoignable')),
        )({}),
      ),
    ).toEqual({ statut: 500, corps: { error: 'Internal server error' } })
  })
})
