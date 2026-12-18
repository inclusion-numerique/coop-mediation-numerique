import { POURCENTAGE_DE_L_ENSEMBLE } from '@/libraries/proportions'
import type { Effectif } from '../../../domain'
import { Pourcentage } from './pourcentage'

export type Proportion = {
  readonly effectif: Effectif
  readonly pourcentage: Pourcentage
}

export const proportion = (
  effectif: Effectif,
  ensemble: Effectif,
): Proportion => ({
  effectif,
  pourcentage: Pourcentage(
    ensemble === 0
      ? 0
      : Math.min(
          POURCENTAGE_DE_L_ENSEMBLE,
          Math.round((effectif / ensemble) * POURCENTAGE_DE_L_ENSEMBLE),
        ),
  ),
})
