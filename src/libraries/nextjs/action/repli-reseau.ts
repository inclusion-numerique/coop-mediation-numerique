import { unstable_isUnrecognizedActionError as estUneActionInconnueDuServeur } from 'next/dist/client/components/unrecognized-action-error'
import { z } from 'zod'
import { ServerActionError, type ServerActionResult } from './result'

const InterruptionDeNext = z.object({ digest: z.string().startsWith('NEXT_') })

const estUneInterruptionDeNext = (erreur: unknown): boolean =>
  InterruptionDeNext.safeParse(erreur).success

export const avecRepliReseau =
  <TArgs extends unknown[], TSuccess, TCode extends string>(
    action: (...args: TArgs) => Promise<ServerActionResult<TSuccess, TCode>>,
  ) =>
  async (...args: TArgs): Promise<ServerActionResult<TSuccess, TCode>> => {
    try {
      return await action(...args)
    } catch (erreur: unknown) {
      if (estUneInterruptionDeNext(erreur)) {
        throw erreur
      }
      return ServerActionError<TCode>(
        estUneActionInconnueDuServeur(erreur)
          ? 'VersionPerimee'
          : 'ServeurInjoignable',
      )
    }
  }
