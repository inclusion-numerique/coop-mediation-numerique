import type { CodeDEchec, EchecDAction } from './echecs'

export type ServerActionSuccess<T> = { success: true; data: T }

export type ServerActionError<TCode extends string = never> = {
  success: false
  error: EchecDAction<TCode>
}

export type ServerActionResult<TSuccess = void, TCode extends string = never> =
  | ServerActionSuccess<TSuccess>
  | ServerActionError<TCode>

export const ServerActionError = <TCode extends string = never>(
  code: CodeDEchec<NoInfer<TCode>>,
): ServerActionError<TCode> => ({
  success: false,
  error: { code },
})

export const ServerActionSuccess = <T = void>(
  data?: T,
): ServerActionSuccess<T> => ({
  success: true,
  data: (data ?? undefined) as T,
})
