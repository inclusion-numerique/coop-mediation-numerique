import { ORIGINE_DU_SERVICE_D_ADRESSE } from '../../../libraries/ban/service'
import { environnementClient } from '../../environnement'
import type { ServicesDeLaPolitique } from './politique-de-securite'

export const servicesDeLaPolitique = (): ServicesDeLaPolitique => {
  const client = environnementClient()
  return {
    production: client.NODE_ENV === 'production',
    proConnect: client.NEXT_PUBLIC_PROCONNECT_HOSTNAME,
    serviceDAdresse: ORIGINE_DU_SERVICE_D_ADRESSE,
    matomo: client.NEXT_PUBLIC_MATOMO_HOST,
    sentryDsn: client.NEXT_PUBLIC_SENTRY_DSN,
    sentryEnvironment: client.NEXT_PUBLIC_SENTRY_ENVIRONMENT,
  }
}
