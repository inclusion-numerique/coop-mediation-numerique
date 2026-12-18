import { v4 } from 'uuid'
import { prismaClient } from '@/configuration/prisma'
import { journal, signaler } from '@/configuration/telemetry/serveur'
import { createStopwatch } from '@/libraries/chronometre'
import { executeAnonymiserLesComptesInactifs } from './anonymiser-les-comptes-inactifs/anonymiser-les-comptes-inactifs.execution'
import { executeInactiveUsersReminders } from './inactive-users-reminders/inactive-users-reminders.execution'
import type { Job, JobDe, JobExecutor, JobName } from './jobs'
import type { IssueDuJob } from './journal-du-job'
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

const executer = <Name extends JobName>(nom: Name, job: JobDe<Name>) =>
  jobExecutors[nom](job)

const messageDe = (error: unknown): string =>
  (error instanceof Error && error.message) || 'Unknown error'

const pileDe = (error: unknown): string | undefined =>
  (error instanceof Error && error.stack) || undefined

export const executeJob = async (job: Job): Promise<IssueDuJob> => {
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
    const result = await executer(job.name, job)
    const { ended, duration } = stopWatch.stop()

    await prismaClient.jobExecution
      .update({
        where: { id },
        data: {
          result,
          completed: ended,
        },
      })
      .catch((error) => {
        signaler(error)
        journal.log({
          level: 'error',
          event: `job:${job.name}:record:failure`,
        })
      })

    return {
      id,
      status: 'ok',
      result,
      duration,
    }
  } catch (error) {
    signaler(error)
    const { ended, duration } = stopWatch.stop()

    await prismaClient.jobExecution
      .update({
        where: { id },
        data: {
          error: messageDe(error),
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
        message: messageDe(error),
        stack: pileDe(error),
      },
    }
  }
}
