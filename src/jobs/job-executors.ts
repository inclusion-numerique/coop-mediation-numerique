import { v4 } from 'uuid'
import { prismaClient } from '@/configuration/prisma'
import { signaler } from '@/configuration/telemetry/serveur'
import { createStopwatch } from '@/libraries/chronometre'
import { executeAnonymiserLesComptesInactifs } from './anonymiser-les-comptes-inactifs/anonymiser-les-comptes-inactifs.execution'
import { executeInactiveUsersReminders } from './inactive-users-reminders/inactive-users-reminders.execution'
import type { Job, JobExecutor, JobName } from './jobs'
import { executeRecalerLaSituationDesActivites } from './recaler-la-situation-des-activites/recaler-la-situation-des-activites.execution'
import { executeRemoveOrphanBrevoContacts } from './remove-orphan-brevo-contacts/remove-orphan-brevo-contacts.execution'
import { executeRetirerLesRolesVacants } from './retirer-les-roles-vacants/retirer-les-roles-vacants.execution'
import { executeSupprimerLesUsagersSansSuivi } from './supprimer-les-usagers-sans-suivi/supprimer-les-usagers-sans-suivi.execution'
import { executeSyncRdvspData } from './sync-rdvsp-data/sync-rdvsp-data.execution'
import { executeSynchroniserLesRolesBrevo } from './synchroniser-les-roles-brevo/synchroniser-les-roles-brevo.execution'

// Create an object that for each JobName, MUST has a JobExecutor<Name>
const jobExecutors: {
  [Name in JobName]: JobExecutor<Name>
} = {
  'anonymiser-les-comptes-inactifs': executeAnonymiserLesComptesInactifs,
  'inactive-users-reminders': executeInactiveUsersReminders,
  'recaler-la-situation-des-activites': executeRecalerLaSituationDesActivites,
  'remove-orphan-brevo-contacts': executeRemoveOrphanBrevoContacts,
  'retirer-les-roles-vacants': executeRetirerLesRolesVacants,
  'supprimer-les-usagers-sans-suivi': executeSupprimerLesUsagersSansSuivi,
  'sync-rdvsp-data': executeSyncRdvspData,
  'synchroniser-les-roles-brevo': executeSynchroniserLesRolesBrevo,
}

export const executeJob = async (job: Job) => {
  const stopWatch = createStopwatch()

  const id = v4()

  await prismaClient.jobExecution.create({
    data: {
      id,
      name: job.name,
      ...(job.payload === undefined ? {} : { data: job.payload }),
      started: stopWatch.started,
    },
  })

  try {
    const executor = jobExecutors[job.name] as JobExecutor<(typeof job)['name']>
    const result = await executor(job)
    const { ended, duration } = stopWatch.stop()

    await prismaClient.jobExecution
      .update({
        where: { id },
        data: {
          result: result as Record<string, string>,
          completed: ended,
        },
      })
      .catch((error) => {
        signaler(error)
        // biome-ignore lint/suspicious/noConsole: we need output from job executions
        console.error(error)
      })

    return {
      id,
      status: 'ok',
      result,
      duration,
    }
  } catch (error) {
    signaler(error)
    // biome-ignore lint/suspicious/noConsole: we need output from job executions
    console.error(error)
    const { ended, duration } = stopWatch.stop()

    const typedError = error as {
      message?: string
      stack?: string
    }

    await prismaClient.jobExecution
      .update({
        where: { id },
        data: {
          error: typedError.message || 'Unknown error',
          errored: ended,
        },
      })
      .catch((persistenceError) => {
        signaler(persistenceError)
      })

    return {
      status: 'error',
      duration,
      error: {
        message: typedError.message || 'Unknown error',
        stack: typedError.stack || undefined,
      },
    }
  }
}
