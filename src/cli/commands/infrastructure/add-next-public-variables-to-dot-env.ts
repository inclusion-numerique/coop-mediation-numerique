import { Argument, Command, Option } from '@commander-js/extra-typings'
import { appendEnvVariablesToDotEnvFile } from '@/cli/dot-env-file'
import { output } from '@/libraries/console'
import { variablesDeSentry } from './variables-de-sentry'

const cibleDuDeploiement = (
  local: boolean,
  namespace: string,
): 'local' | 'main' | 'preview' => {
  if (local) {
    return 'local'
  }
  return namespace === 'main' ? 'main' : 'preview'
}

export const addNextPublicVariablesToDotEnv = new Command()
  .command('dotenv:add-next-public')
  .addArgument(new Argument('<namespace>', 'deployment namespace'))
  .addOption(new Option('--local', 'local deployment target'))
  .action(async (namespace, { local }) => {
    const targetEnv = cibleDuDeploiement(local === true, namespace)

    output(`Adding next public variables to .env for "${targetEnv}" target`)

    await appendEnvVariablesToDotEnvFile({
      comment: 'Next public environment needed at build time',
      environmentVariables: [
        ...variablesDeSentry({ namespace, local: local === true }),
        ...(targetEnv === 'local'
          ? []
          : [{ name: 'NEXT_PUBLIC_BRANCH', value: namespace }]),
        {
          name: 'NEXT_PUBLIC_PROCONNECT_HOSTNAME',
          value: `$PROCONNECT_${targetEnv.toUpperCase()}_HOSTNAME`,
        },
        {
          name: 'NEXT_PUBLIC_PROCONNECT_CLIENT_ID',
          value: `$PROCONNECT_${targetEnv.toUpperCase()}_CLIENT_ID`,
        },
        {
          name: 'NEXT_PUBLIC_RDV_SERVICE_PUBLIC_OAUTH_HOSTNAME',
          value: `$RDV_SERVICE_PUBLIC_${targetEnv.toUpperCase()}_OAUTH_HOSTNAME`,
        },
        {
          name: 'NEXT_PUBLIC_RDV_SERVICE_PUBLIC_OAUTH_CLIENT_ID',
          value: `$RDV_SERVICE_PUBLIC_${targetEnv.toUpperCase()}_OAUTH_CLIENT_ID`,
        },
      ],
    })
  })
