import type { TagsDetenus } from './essaimage'
import type { MediateurId } from './mediateur-id'
import type { Tag } from './tag'
import type { TagId } from './tag-id'

export type LireUnTagActif = (tagId: TagId) => Promise<Tag | null>

export type LireLesTagsDetenus = (
  mediateurIds: readonly MediateurId[],
) => Promise<readonly TagsDetenus[]>
