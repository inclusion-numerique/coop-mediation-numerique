import { describe, expect, it } from 'vitest'
import { fromResult } from './from-result'

type Introuvable = { readonly _tag: 'Introuvable'; readonly email: string }

describe('fromResult', () => {
  it('renvoie la donnée d’un succès', async () => {
    const action = fromResult(async () => ({
      success: true as const,
      data: 'Piaf',
    }))

    expect(await action({})).toEqual({ success: true, data: 'Piaf' })
  })

  it('ne renvoie que le code d’un échec, sans les données qu’il porte', async () => {
    const action = fromResult(
      async (): Promise<
        { success: true; data: string } | { success: false; error: Introuvable }
      > => ({
        success: false,
        error: { _tag: 'Introuvable', email: 'jean.dupont@example.com' },
      }),
    )

    expect(await action({})).toEqual({
      success: false,
      error: { code: 'Introuvable' },
    })
  })
})
