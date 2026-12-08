import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from './result'

export const fromResult =
  <TCtx, TResult, TError extends { readonly _tag: string }>(
    handler: (
      ctx: TCtx,
    ) => Promise<
      { success: true; data: TResult } | { success: false; error: TError }
    >,
  ): ((ctx: TCtx) => Promise<ServerActionResult<TResult, TError['_tag']>>) =>
  async (ctx) => {
    const result = await handler(ctx)

    return result.success
      ? ServerActionSuccess(result.data)
      : ServerActionError<TError['_tag']>(result.error._tag)
  }
