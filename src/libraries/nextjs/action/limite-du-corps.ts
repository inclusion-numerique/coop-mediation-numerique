import { LIMITE_DU_CORPS_DES_ACTIONS } from '../corps-des-actions'
import { ServerActionError, type ServerActionResult } from './result'

const tailleDuCorps = (args: ReadonlyArray<unknown>): number =>
  new TextEncoder().encode(JSON.stringify(args)).length

export const avecLimiteDuCorps =
  <TArgs extends unknown[], TSuccess, TCode extends string>(
    action: (...args: TArgs) => Promise<ServerActionResult<TSuccess, TCode>>,
  ) =>
  async (
    ...args: TArgs
  ): Promise<ServerActionResult<TSuccess, TCode | 'CorpsTropVolumineux'>> =>
    tailleDuCorps(args) > LIMITE_DU_CORPS_DES_ACTIONS
      ? ServerActionError('CorpsTropVolumineux')
      : action(...args)
