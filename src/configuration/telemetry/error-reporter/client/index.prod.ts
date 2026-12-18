import { createSentryReporter } from '@arckit/telemetry/error-reporter'
import { captureRouterTransitionStart } from '@sentry/nextjs'
import { initialiserSentry } from '../initialiser-sentry'

export const errorReporter = createSentryReporter()

export const register = (): void => initialiserSentry()

export const onRouterTransitionStart = captureRouterTransitionStart
