import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { withInput } from './with-input'

const contexte = async (ctx: object) => ({ success: true as const, data: ctx })

describe('entrée d’une action', () => {
  it('transmet l’entrée validée et transformée par le schéma', async () => {
    expect(
      await withInput(z.object({ nombre: z.coerce.number() }))(
        {},
        { nombre: '1' },
        contexte,
      ),
    ).toEqual({ success: true, data: { input: { nombre: 1 } } })
  })

  it('rejette une entrée invalide', async () => {
    await expect(
      withInput(z.object({ nombre: z.number() }))({}, {}, contexte),
    ).rejects.toThrow(z.ZodError)
  })
})
