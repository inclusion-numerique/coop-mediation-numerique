import { withSentryConfig } from '@sentry/nextjs/config'
import type { NextConfig } from 'next'
import { environnementClient } from './src/configuration/environnement'
import {
  environnementOutillage,
  verifierEnvironnementServeurWeb,
} from './src/configuration/environnement/serveur'
import { LIMITE_DU_CORPS_DES_ACTIONS } from './src/configuration/nextjs/corps-des-actions'
import {
  politiqueAppliquee,
  servicesDeLaPolitique,
} from './src/configuration/nextjs/politique-de-securite'

const client = environnementClient()
verifierEnvironnementServeurWeb()

const outillage = environnementOutillage()

const nextConfig: NextConfig = {
  output: 'standalone',
  typedRoutes: true,
  poweredByHeader: false,
  serverExternalPackages: [
    '@etalab/decoupage-administratif',
    'exceljs',
    'html-minifier-terser',
    'mjml',
    'mjml-core',
  ],
  experimental: {
    serverActions: {
      bodySizeLimit: LIMITE_DU_CORPS_DES_ACTIONS,
    },
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  headers: async () => [
    {
      source: '/:chemin*',
      headers: [
        {
          key: 'Content-Security-Policy',
          value: politiqueAppliquee(servicesDeLaPolitique()),
        },
      ],
    },
  ],
  ...(outillage.NEXT_DEPLOYMENT_ID === undefined
    ? {}
    : { deploymentId: outillage.NEXT_DEPLOYMENT_ID }),
}

export default withSentryConfig(nextConfig, {
  silent: false,
  widenClientFileUpload: true,
  ...(outillage.SENTRY_CI_TOKEN === undefined
    ? {}
    : { authToken: outillage.SENTRY_CI_TOKEN }),
  release: {
    name: client.NEXT_PUBLIC_APP_VERSION,
    create: outillage.SENTRY_ENABLE_RELEASE,
  },
  sourcemaps: {
    disable: !outillage.SENTRY_ENABLE_RELEASE,
  },
})
