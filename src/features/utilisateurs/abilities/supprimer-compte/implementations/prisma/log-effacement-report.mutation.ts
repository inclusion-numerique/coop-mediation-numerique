import { addMutationLog } from '@/configuration/prisma'
import type { CompteSupprime } from '../../domain'

const etapeJournalisee = (
  result: CompteSupprime['report']['results'][number],
) => {
  if (result._tag === 'erased') {
    return { step: result.step, state: 'erased', count: result.count }
  }
  return result._tag === 'skipped'
    ? { step: result.step, state: 'skipped' }
    : { step: result.step, state: 'failed', cause: result.cause }
}

export const logEffacementReport = (compte: CompteSupprime): void => {
  addMutationLog({
    userId: compte.id,
    nom: 'SupprimerCompte',
    data: {
      motif: compte.motif,
      supprimeLe: compte.supprimeLe.toISOString(),
      report: compte.report._tag,
      results: compte.report.results.map(etapeJournalisee),
    },
  })
}
