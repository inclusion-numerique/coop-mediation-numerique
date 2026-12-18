import { subDays } from '@/libraries/date'
import { type Result, success } from '@/libraries/result'
import type { UsagerId } from '../../../domain/identifiants/usager-id'
import type { SupprimerLesUsagersSansSuiviPorts } from './ports'

const JOURS_AVANT_SUPPRESSION = 1

export type UsagersSansSuivi =
  | { readonly _tag: 'Simules'; readonly usagerIds: readonly UsagerId[] }
  | {
      readonly _tag: 'Supprimes'
      readonly usagerIds: readonly UsagerId[]
      readonly relusAvant: Date
    }

export const supprimerLesUsagersSansSuivi =
  ({
    lireLesUsagersSansSuivi,
    supprimerLesCopiesSansSuivi,
  }: SupprimerLesUsagersSansSuiviPorts) =>
  async ({
    maintenant,
    simuler,
  }: {
    readonly maintenant: Date
    readonly simuler: boolean
  }): Promise<Result<UsagersSansSuivi, never>> => {
    const relusAvant = subDays(maintenant, JOURS_AVANT_SUPPRESSION)
    const usagerIds = await lireLesUsagersSansSuivi(relusAvant)

    if (simuler) {
      return success({ _tag: 'Simules', usagerIds })
    }

    const suppression = { usagerIds, relusAvant }
    await supprimerLesCopiesSansSuivi(suppression)

    return success({ _tag: 'Supprimes', ...suppression })
  }
