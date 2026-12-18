import type { ErrorReporter } from '@arckit/telemetry/error-reporter'
import type { Logger } from '@arckit/telemetry/logger'
import { ZodError } from 'zod'
import { journalDeLAction, type NomDeLAction } from './journal-de-l-action'
import { ServerActionError, type ServerActionResult } from './result'

type Merge<A extends object, B extends object> = Omit<A, keyof B> & B

type Next<TCtx extends object, TResult, TError extends string> = (
  ctx: TCtx,
) => Promise<ServerActionResult<TResult, TError>>

export type PipeMiddleware<
  TCtxIn extends object,
  TCtxOut extends object,
  TResult,
  TError extends string = never,
> = (
  ctx: TCtxIn,
  rawInput: unknown,
  next: Next<TCtxOut, TResult, TError>,
) => Promise<ServerActionResult<TResult, TError>>

declare const actionInput: unique symbol

export type InputPipeMiddleware<
  TCtxIn extends object,
  TCtxOut extends object,
  TInput,
> = PipeMiddleware<TCtxIn, TCtxOut, unknown, never> & {
  readonly [actionInput]?: TInput
}

type AnyPipeMiddleware = PipeMiddleware<
  Record<string, unknown>,
  Record<string, unknown>,
  unknown,
  string
>

type ActionFunction<TInput, TResult, TError extends string> = [TInput] extends [
  undefined,
]
  ? () => Promise<ServerActionResult<TResult, TError>>
  : (input: TInput) => Promise<ServerActionResult<TResult, TError>>

interface ActionBuilder<TCtx extends object, TInput = undefined> {
  use<TCtxOut extends object, TIn = TInput>(
    middleware: PipeMiddleware<TCtx, TCtxOut, unknown, never> & {
      readonly [actionInput]?: TIn
    },
  ): ActionBuilder<Merge<TCtx, TCtxOut>, TIn>

  execute<TResult = undefined, TError extends string = never>(
    handler: (
      ctx: TCtx,
    ) => Promise<ServerActionResult<TResult, TError> | TResult | undefined>,
  ): ActionFunction<TInput, TResult, TError>
}

const estUnResultat = <TResult, TError extends string>(
  result: ServerActionResult<TResult, TError> | TResult | undefined,
): result is ServerActionResult<TResult, TError> =>
  typeof result === 'object' && result !== null && 'success' in result

const toSuccessResult = <TResult, TError extends string>(
  result: ServerActionResult<TResult, TError> | TResult | undefined,
): ServerActionResult<TResult, TError> =>
  estUnResultat(result)
    ? result
    : { success: true, data: (result ?? undefined) as TResult }

const buildPipeline = <TResult, TError extends string>(
  middlewares: AnyPipeMiddleware[],
  handler: (
    ctx: Record<string, unknown>,
  ) => Promise<ServerActionResult<TResult, TError> | TResult | undefined>,
): ((
  ctx: Record<string, unknown>,
  rawInput: unknown,
) => Promise<ServerActionResult<TResult, TError>>) => {
  const execute =
    (index: number) =>
    async (
      ctx: Record<string, unknown>,
      rawInput: unknown,
    ): Promise<ServerActionResult<TResult, TError>> => {
      const middleware = middlewares[index]

      return middleware
        ? (middleware(ctx, rawInput, (nextCtx) =>
            execute(index + 1)({ ...ctx, ...nextCtx }, rawInput),
          ) as Promise<ServerActionResult<TResult, TError>>)
        : toSuccessResult(await handler(ctx))
    }

  return execute(0)
}

type DansLaRequete = <T>(executer: () => Promise<T>) => Promise<T>

type ActionBuilderOptions = {
  readonly nom: NomDeLAction
  readonly errorReporter: ErrorReporter
  readonly journal: Logger
  readonly dansLaRequete?: DansLaRequete
}

const directement: DansLaRequete = (executer) => executer()

const echecDeLException = (
  erreur: unknown,
): 'SaisieInvalide' | 'ErreurTechnique' =>
  erreur instanceof ZodError ? 'SaisieInvalide' : 'ErreurTechnique'

const enErreur = (erreur: unknown): Error =>
  erreur instanceof Error ? erreur : new Error(String(erreur))

export const actionBuilder = (
  options: ActionBuilderOptions,
): ActionBuilder<object> => {
  const createBuilder = <TCtx extends object, TInput = undefined>(
    middlewares: AnyPipeMiddleware[],
  ): ActionBuilder<TCtx, TInput> => ({
    use: (middleware) =>
      createBuilder([...middlewares, middleware as AnyPipeMiddleware]),

    execute: <TResult = undefined, TError extends string = never>(
      handler: (
        ctx: TCtx,
      ) => Promise<ServerActionResult<TResult, TError> | TResult | undefined>,
    ) => {
      const pipeline = buildPipeline<TResult, TError>(
        middlewares,
        handler as (
          ctx: Record<string, unknown>,
        ) => Promise<ServerActionResult<TResult, TError> | TResult | undefined>,
      )

      const executer = async (
        rawInput?: unknown,
      ): Promise<ServerActionResult<TResult, TError>> => {
        try {
          return await pipeline({}, rawInput)
        } catch (error: unknown) {
          const { isRedirectError } = await import('./action-error')
          if (isRedirectError(error)) {
            throw error
          }

          options.errorReporter.captureException({ error: enErreur(error) })

          return ServerActionError<TError>(echecDeLException(error))
        }
      }

      const journaliser = journalDeLAction(options.nom)

      const action = (
        rawInput?: unknown,
      ): Promise<ServerActionResult<TResult, TError>> =>
        (options.dansLaRequete ?? directement)(async () => {
          const resultat = await executer(rawInput)
          options.journal.log(journaliser(resultat))
          return resultat
        })

      return action as ActionFunction<TInput, TResult, TError>
    },
  })

  return createBuilder<object>([])
}
