import { supprimerLesUsagersSansSuivi } from '@/features/rdvsp/abilities/supprimer-les-usagers-sans-suivi/domain/supprimer-les-usagers-sans-suivi'
import { supprimerLesCopiesSansSuivi } from '@/features/rdvsp/abilities/supprimer-les-usagers-sans-suivi/implementations/prisma/copies-sans-suivi.mutation'
import { lireLesUsagersSansSuivi } from '@/features/rdvsp/abilities/supprimer-les-usagers-sans-suivi/implementations/prisma/usagers-sans-suivi.query'
import { output } from '@/libraries/console'
import type { JobExecutor } from '../jobs'

export const executeSupprimerLesUsagersSansSuivi: JobExecutor<
  'supprimer-les-usagers-sans-suivi'
> = async (job) => {
  const simuler = job.payload?.simuler ?? true

  const resultat = await supprimerLesUsagersSansSuivi({
    lireLesUsagersSansSuivi,
    supprimerLesCopiesSansSuivi,
  })({ maintenant: new Date(), simuler })

  const usagers = resultat.data.usagerIds.length

  output(
    `supprimer-les-usagers-sans-suivi: ${usagers} usagers sans suivi${simuler ? ' (simulation)' : ''}`,
  )

  return { simuler, usagers }
}
