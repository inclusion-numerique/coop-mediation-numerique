import { thematiquesAccompagnementColors } from '@/features/activites/ui/labels/couleurs.labels'
import { ProgressItemList } from '@/libraries/proportions/composants'
import type { RepartitionPresentee } from '../presenters/repartition.presenter'

const desc = (
  { count: countA }: { count: number },
  { count: countB }: { count: number },
) => countB - countA

const toMaxProportion = (
  max: number,
  { proportion }: { proportion: number },
) => (proportion > max ? proportion : max)

export const ThematiquesDesAccompagnements = ({
  thematiques,
}: {
  thematiques: RepartitionPresentee['thematiques']
}) => (
  <ProgressItemList
    items={[...thematiques].sort(desc)}
    colors={thematiquesAccompagnementColors}
    maxProportion={thematiques.reduce(toMaxProportion, 0)}
  />
)
