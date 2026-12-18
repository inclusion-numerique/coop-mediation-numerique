import { init } from '@sentry/nextjs'
import { environnementClient } from '@/configuration/environnement'
import { BRUIT_DU_NAVIGATEUR } from './bruit-du-navigateur'
import { PROTECTION_DES_DONNEES } from './protection-des-donnees'

const TAUX_D_ECHANTILLONNAGE_PAR_DEFAUT = 0.01

// Routes à ignorer pour le tracing (haut volume, peu d'intérêt)
const ignoredTraceRoutes = [
  '/monitoring', // tunnel Sentry
  '/_next/',
  '/favicon',
  '/images/',
]

export const initialiserSentry = (): void => {
  if (
    !environnementClient().NEXT_PUBLIC_SENTRY_DSN ||
    environnementClient().NODE_ENV !== 'production'
  ) {
    return
  }

  init({
    dsn: environnementClient().NEXT_PUBLIC_SENTRY_DSN,
    environment: environnementClient().NEXT_PUBLIC_SENTRY_ENVIRONMENT,
    release: environnementClient().NEXT_PUBLIC_APP_VERSION,
    ...PROTECTION_DES_DONNEES,
    ...BRUIT_DU_NAVIGATEUR,
    tracesSampler: ({ name, parentSampled }) => {
      // Toujours hériter du parent si défini
      if (parentSampled !== undefined) {
        return parentSampled
      }

      // Ignorer complètement certaines routes à haut volume / peu intéressantes
      if (ignoredTraceRoutes.some((route) => name.includes(route))) {
        return 0
      }

      return TAUX_D_ECHANTILLONNAGE_PAR_DEFAUT
    },
  })
}
