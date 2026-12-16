import { tagsColor } from '@/features/activites/ui/labels/couleurs.labels'
import { ProgressItemList } from '@/libraries/proportions/composants'
import type { parTagPresentes } from '../presenters/par-tag.presenter'

const desc = (
  { count: countA }: { count: number },
  { count: countB }: { count: number },
) => countB - countA

const toMaxProportion = (
  max: number,
  { proportion }: { proportion: number },
) => (proportion > max ? proportion : max)

export const TagsDesAccompagnements = ({
  tags,
}: {
  tags: ReturnType<typeof parTagPresentes>
}) => (
  <ProgressItemList
    items={[...tags].sort(desc)}
    colors={tagsColor}
    maxProportion={tags.reduce(toMaxProportion, 0)}
  />
)
