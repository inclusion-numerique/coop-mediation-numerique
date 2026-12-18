import { unstable_isUnrecognizedActionError as estUneActionInconnueDuServeur } from 'next/dist/client/components/unrecognized-action-error'
import { ServerActionError, type ServerActionResult } from './result'

const estUneInterruptionDeNext = (erreur: unknown): boolean =>
  typeof erreur === 'object' &&
  erreur !== null &&
  'digest' in erreur &&
  typeof erreur.digest === 'string' &&
  erreur.digest.startsWith('NEXT_')

export const avecRepliReseau =
  <TArgs extends unknown[], TSuccess, TCode extends string>(
    action: (...args: TArgs) => Promise<ServerActionResult<TSuccess, TCode>>,
  ) =>
  async (...args: TArgs): Promise<ServerActionResult<TSuccess, TCode>> => {
    try {
      return await action(...args)
    } catch (erreur: unknown) {
      if (estUneInterruptionDeNext(erreur)) throw erreur
      return ServerActionError<TCode>(
        estUneActionInconnueDuServeur(erreur)
          ? 'VersionPerimee'
          : 'ServeurInjoignable',
      )
    }
  }
