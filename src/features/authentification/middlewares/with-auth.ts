import type { PipeMiddleware, ServerActionResult } from '@/libraries/nextjs'
import { ServerActionError } from '@/libraries/nextjs'

export const creerWithAuth =
  <TUtilisateur>(lireLUtilisateur: () => Promise<TUtilisateur | null>) =>
  (): PipeMiddleware<object, { user: TUtilisateur }, unknown> =>
  async (_ctx, _rawInput, next): Promise<ServerActionResult<unknown>> => {
    const user = await lireLUtilisateur()
    return user === null ? ServerActionError('NonConnecte') : next({ user })
  }
