import { prismaClient } from '@/configuration/prisma'
import type { JobName } from './jobs'

// Le début, et non la fin, de la dernière exécution réussie : ce qui a changé
// pendant qu'elle tournait sera repris par la suivante.
export const derniereExecutionReussie = async (
  name: JobName,
): Promise<Date | null> =>
  (
    await prismaClient.jobExecution.findFirst({
      where: { name, completed: { not: null }, errored: null },
      orderBy: { started: 'desc' },
      select: { started: true },
    })
  )?.started ?? null
