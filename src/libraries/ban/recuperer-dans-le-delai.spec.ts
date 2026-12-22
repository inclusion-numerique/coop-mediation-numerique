import { describe, expect, it } from 'vitest'
import { recupererDansLeDelai } from './recuperer-dans-le-delai'

const quiNeRepondJamais: typeof fetch = (_, options) =>
  new Promise((_resolve, reject) => {
    options?.signal?.addEventListener('abort', () =>
      reject(options.signal?.reason),
    )
  })

describe('récupérer dans le délai', () => {
  it('abandonne une requête restée sans réponse', async () => {
    await expect(
      recupererDansLeDelai(1, quiNeRepondJamais)('https://exemple.fr'),
    ).rejects.toMatchObject({ name: 'TimeoutError' })
  })

  it('rend la réponse arrivée à temps', async () => {
    const reponse = await recupererDansLeDelai(1000, async () =>
      Response.json('à temps'),
    )('https://exemple.fr')

    expect(await reponse.json()).toBe('à temps')
  })
})
