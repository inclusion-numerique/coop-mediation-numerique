import { getScope } from '@arckit/telemetry/context'
import {
  createSentryReporter,
  type ErrorReporter,
} from '@arckit/telemetry/error-reporter'
import * as Sentry from '@sentry/nextjs'
import { ENTETE_DE_L_IDENTIFIANT_DE_REQUETE } from '../../requete'
import { CHEMIN_DU_TUNNEL, initialiserSentry } from '../initialiser-sentry'

const ETIQUETTE_DE_LA_REQUETE = 'request_id'

const identifiantDuContexte = (): string | undefined => {
  const contexte = getScope()
  return contexte?.source === 'client' ? undefined : contexte?.requestId
}

const etiqueter =
  (identifiant: unknown) =>
  (scope: Sentry.Scope): void => {
    if (typeof identifiant === 'string') {
      scope.setTag(ETIQUETTE_DE_LA_REQUETE, identifiant)
    }
  }

const sentry = createSentryReporter({ getScope })

export const errorReporter: ErrorReporter = {
  captureException: (capture) =>
    Sentry.withScope((scope) => {
      etiqueter(identifiantDuContexte())(scope)
      return sentry.captureException(capture)
    }),
  captureMessage: (capture) =>
    Sentry.withScope((scope) => {
      etiqueter(identifiantDuContexte())(scope)
      return sentry.captureMessage(capture)
    }),
}

export const register = async (): Promise<void> =>
  initialiserSentry({
    integrations: [Sentry.serveTunnelIntegration({ path: CHEMIN_DU_TUNNEL })],
  })

export const onRequestError: typeof Sentry.captureRequestError = (
  error,
  request,
  contexte,
) =>
  Sentry.withScope((scope) => {
    etiqueter(request.headers[ENTETE_DE_L_IDENTIFIANT_DE_REQUETE])(scope)
    Sentry.captureRequestError(error, request, contexte)
  })

export const flush = (delai: number): Promise<boolean> => Sentry.flush(delai)
