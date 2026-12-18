import * as Sentry from '@sentry/nextjs'
import { environnementClient } from '@/configuration/environnement'
import { BRUIT_DU_NAVIGATEUR } from './bruit-du-navigateur'
import { PROTECTION_DES_DONNEES } from './protection-des-donnees'

export const CHEMIN_DU_TUNNEL = '/monitoring'

const TAUX_D_ECHANTILLONNAGE = 0.01

const routesSansTrace = [CHEMIN_DU_TUNNEL, '/_next/', '/favicon', '/images/']

type OptionsDuSdk = Pick<
  NonNullable<Parameters<typeof Sentry.init>[0]>,
  'tunnel' | 'integrations'
>

export const initialiserSentry = (optionsDuSdk: OptionsDuSdk): void => {
  if (
    !environnementClient().NEXT_PUBLIC_SENTRY_DSN ||
    environnementClient().NODE_ENV !== 'production'
  ) {
    return
  }

  Sentry.init({
    dsn: environnementClient().NEXT_PUBLIC_SENTRY_DSN,
    environment: environnementClient().NEXT_PUBLIC_SENTRY_ENVIRONMENT,
    release: environnementClient().NEXT_PUBLIC_APP_VERSION,
    ...PROTECTION_DES_DONNEES,
    ...BRUIT_DU_NAVIGATEUR,
    ...optionsDuSdk,
    tracesSampler: ({ name, parentSampled }) => {
      if (parentSampled !== undefined) {
        return parentSampled
      }

      if (routesSansTrace.some((route) => name.includes(route))) {
        return 0
      }

      return TAUX_D_ECHANTILLONNAGE
    },
  })
}
