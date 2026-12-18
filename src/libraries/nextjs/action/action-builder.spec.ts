import { createNoopReporter } from '@arckit/telemetry/error-reporter'
import { noopLogger } from '@arckit/telemetry/logger'
import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { actionBuilder as baseActionBuilder } from './action-builder'
import { withInput } from './middlewares'
import { ServerActionError } from './result'

const errorReporter = createNoopReporter()

const actionBuilder = () =>
  baseActionBuilder({
    nom: 'essai:agir',
    errorReporter,
    journal: noopLogger(),
  })

const InputValidation = z.object({ nom: z.string().min(1) })

describe('actionBuilder', () => {
  it('retourne le résultat du handler en succès', async () => {
    const action = actionBuilder()
      .use(withInput(InputValidation))
      .execute(async ({ input }) => input.nom)

    expect(await action({ nom: 'Piaf' })).toEqual({
      success: true,
      data: 'Piaf',
    })
  })

  it('type l’entrée de l’action depuis le schéma de withInput', async () => {
    const action = actionBuilder()
      .use(withInput(InputValidation))
      .execute(async ({ input }) => input.nom)

    // @ts-expect-error — propriété inconnue rejetée à la compilation
    await action({ nom: 'Piaf', inconnu: true })
    // @ts-expect-error — entrée requise pour une action avec withInput
    await action()
  })

  it('expose une action sans argument en l’absence de withInput', async () => {
    const action = actionBuilder().execute(async () => 'ok')

    expect(await action()).toEqual({ success: true, data: 'ok' })
  })

  it('convertit une entrée invalide en échec SaisieInvalide, sans le détail de la validation', async () => {
    const action = actionBuilder()
      .use(withInput(InputValidation))
      .execute(async ({ input }) => input.nom)

    expect(await action({ nom: '' })).toEqual({
      success: false,
      error: { code: 'SaisieInvalide' },
    })
  })

  it('convertit une exception du handler en échec ErreurTechnique, sans son message', async () => {
    const action = actionBuilder().execute(async () => {
      throw new Error('mot de passe : s3cr3t')
    })

    expect(await action()).toEqual({
      success: false,
      error: { code: 'ErreurTechnique' },
    })
  })

  it('ne transmet pas une chaîne levée par le handler', async () => {
    const action = actionBuilder().execute(async () => {
      throw 'jean.dupont@example.com'
    })

    expect(await action()).toEqual({
      success: false,
      error: { code: 'ErreurTechnique' },
    })
  })

  it('relance les erreurs de redirection Next', async () => {
    const redirect = Object.assign(new Error('NEXT_REDIRECT'), {
      digest: 'NEXT_REDIRECT;replace;/coop;307;',
    })
    const action = actionBuilder().execute(async () => {
      throw redirect
    })

    await expect(action()).rejects.toBe(redirect)
  })

  it('réussit sans donnée quand le handler ne rend rien', async () => {
    const action = actionBuilder().execute(async () => undefined)

    expect(await action()).toStrictEqual({ success: true, data: undefined })
  })

  it('réussit sans donnée quand le handler rend null', async () => {
    const action = actionBuilder().execute(async () => null)

    expect(await action()).toStrictEqual({ success: true, data: undefined })
  })

  it('rend tel quel un résultat d’action rendu par le handler', async () => {
    const action = actionBuilder().execute(async () =>
      ServerActionError<'Introuvable'>('Introuvable'),
    )

    expect(await action()).toEqual({
      success: false,
      error: { code: 'Introuvable' },
    })
  })

  it('enveloppe un objet rendu par le handler qui n’est pas un résultat', async () => {
    const action = actionBuilder().execute(async () => ({ nom: 'Piaf' }))

    expect(await action()).toEqual({ success: true, data: { nom: 'Piaf' } })
  })

  it('transmet au handler le contexte de chaque middleware', async () => {
    const action = actionBuilder()
      .use(async (_ctx, _rawInput, next) => next({ premier: 1 }))
      .use(async (_ctx, _rawInput, next) => next({ second: 2 }))
      .execute(async (ctx) => ctx)

    expect(await action()).toEqual({
      success: true,
      data: { premier: 1, second: 2 },
    })
  })
})
