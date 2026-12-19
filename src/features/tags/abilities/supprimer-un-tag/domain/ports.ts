import type { LireUnTagActif, Portee, TagId } from '../../../domain'

export type EffacerUnTag = (tag: {
  readonly tagId: TagId
  readonly portee: Portee
}) => Promise<void>

export type SupprimerUnTagPorts = {
  readonly lireUnTagActif: LireUnTagActif
  readonly effacer: EffacerUnTag
}
