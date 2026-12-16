import type { LabelAndCount } from '@/libraries/proportions'

const POINTS_AFFICHES = 30

export const pointsDuGraphique = (
  points: readonly LabelAndCount[],
): LabelAndCount[] => points.slice(-POINTS_AFFICHES)
