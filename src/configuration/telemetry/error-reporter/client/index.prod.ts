import { createSentryReporter } from '@arckit/telemetry/error-reporter'
import { captureRouterTransitionStart } from '@sentry/nextjs'
import { CHEMIN_DU_TUNNEL, initialiserSentry } from '../initialiser-sentry'

export const errorReporter = createSentryReporter()

export const register = (): void =>
  initialiserSentry({ tunnel: { path: CHEMIN_DU_TUNNEL } })

export const onRouterTransitionStart = captureRouterTransitionStart
