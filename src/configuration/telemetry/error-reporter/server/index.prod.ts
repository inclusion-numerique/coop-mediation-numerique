import { getScope } from '@arckit/telemetry/context'
import {
  createSentryReporter,
  type ErrorReporter,
} from '@arckit/telemetry/error-reporter'
import {
  captureRequestError,
  type Scope,
  serveTunnelIntegration,
  flush as viderSentry,
  withScope,
} from '@sentry/nextjs'
import { ENTETE_DE_L_IDENTIFIANT_DE_REQUETE } from '../../requete'
import { CHEMIN_DU_TUNNEL, initialiserSentry } from '../initialiser-sentry'

const ETIQUETTE_DE_LA_REQUETE = 'request_id'

const identifiantDuContexte = (): string | undefined => {
  const contexte = getScope()
  return contexte?.source === 'client' ? undefined : contexte?.requestId
}

const etiqueter =
  (identifiant: unknown) =>
  (scope: Scope): void => {
    if (typeof identifiant === 'string') {
      scope.setTag(ETIQUETTE_DE_LA_REQUETE, identifiant)
    }
  }

const sentry = createSentryReporter({ getScope })

export const errorReporter: ErrorReporter = {
  captureException: (capture) =>
    withScope((scope) => {
      etiqueter(identifiantDuContexte())(scope)
      return sentry.captureException(capture)
    }),
  captureMessage: (capture) =>
    withScope((scope) => {
      etiqueter(identifiantDuContexte())(scope)
      return sentry.captureMessage(capture)
    }),
}

export const register = async (): Promise<void> =>
  initialiserSentry({
    integrations: [serveTunnelIntegration({ path: CHEMIN_DU_TUNNEL })],
  })

export const onRequestError: typeof captureRequestError = (
  error,
  request,
  contexte,
) =>
  withScope((scope) => {
    etiqueter(request.headers[ENTETE_DE_L_IDENTIFIANT_DE_REQUETE])(scope)
    captureRequestError(error, request, contexte)
  })

export const flush = (delai: number): Promise<boolean> => viderSentry(delai)
