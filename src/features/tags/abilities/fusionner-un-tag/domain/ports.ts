import type { Tag, TagId } from '../../../domain'
import type { FusionDeTags } from './fusion-de-tags'

type TagsDeLaFusion = {
  readonly sourceId: TagId
  readonly destinationId: TagId
}

export type LireLesTagsDeLaFusion = (tags: TagsDeLaFusion) => Promise<{
  readonly source: Tag | null
  readonly destination: Tag | null
}>

export type ReporterLeTag = (fusion: FusionDeTags) => Promise<void>

export type FusionnerUnTagPorts = {
  readonly lireLesTags: LireLesTagsDeLaFusion
  readonly reporter: ReporterLeTag
}
