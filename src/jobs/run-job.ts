import {
  flush,
  journal,
  register,
  signaler,
} from '@/configuration/telemetry/serveur'
import { executeJob } from './job-executors'
import { JobValidation } from './jobs'
import {
  debutDuJob,
  echecDuLancement,
  finDuJob,
  jobInvalide,
} from './journal-du-job'

const DELAI_D_ENVOI_DES_SIGNALEMENTS_MS = 2000

const [name = 'inconnu', donnees] = process.argv.slice(2)

const lancer = async (): Promise<number> => {
  const job = await JobValidation.safeParseAsync({
    name,
    payload: donnees ? JSON.parse(donnees) : undefined,
  })

  if (!job.success) {
    journal.log(jobInvalide(name))
    return 1
  }

  journal.log(debutDuJob(name))

  const resultat = await executeJob(job.data)

  journal.log(finDuJob(name)(resultat))

  return resultat.status === 'ok' ? 0 : 1
}

register()
  .then(lancer)
  .catch((error: unknown) => {
    journal.log(echecDuLancement(name)(error))
    signaler(error)
    return 1
  })
  .then(async (code) => {
    await flush(DELAI_D_ENVOI_DES_SIGNALEMENTS_MS)
    process.exit(code)
  })
