import { TagsDesAccompagnements } from '../components/TagsDesAccompagnements'
import type { parTagPresentes } from '../presenters/par-tag.presenter'

export const BlocDesTags = async ({
  tags,
}: {
  tags:
    | ReturnType<typeof parTagPresentes>
    | Promise<ReturnType<typeof parTagPresentes>>
}) => <TagsDesAccompagnements tags={await tags} />
