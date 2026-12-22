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

  it('échoue dès la récupération quand le corps s’interrompt', async () => {
    const corpsInterrompu = new ReadableStream({
      start: (flux) => flux.error(new TypeError('interrompu')),
    })

    await expect(
      recupererDansLeDelai(
        1000,
        async () => new Response(corpsInterrompu),
      )('https://exemple.fr'),
    ).rejects.toThrow('interrompu')
  })

  it('garde le statut de la réponse', async () => {
    const reponse = await recupererDansLeDelai(1000, async () =>
      Response.json({}, { status: 504 }),
    )('https://exemple.fr')

    expect(reponse.status).toBe(504)
  })

  it('rend la réponse arrivée à temps', async () => {
    const reponse = await recupererDansLeDelai(1000, async () =>
      Response.json('à temps'),
    )('https://exemple.fr')

    expect(await reponse.json()).toBe('à temps')
  })
})
