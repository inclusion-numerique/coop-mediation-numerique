import type { DotEnvVariable } from '@/cli/dot-env-file'

const ENVIRONNEMENTS_SUIVIS = ['main', 'dev']

export const variablesDeSentry = ({
  namespace,
  local,
}: {
  namespace: string
  local: boolean
}): DotEnvVariable[] =>
  !local && ENVIRONNEMENTS_SUIVIS.includes(namespace)
    ? [{ name: 'NEXT_PUBLIC_SENTRY_ENVIRONMENT', value: namespace }]
    : [{ name: 'NEXT_PUBLIC_SENTRY_DSN', value: '' }]
