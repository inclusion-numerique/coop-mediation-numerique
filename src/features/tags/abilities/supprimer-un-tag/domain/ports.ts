import type { LireUnTagActif, Tag } from '../../../domain'

export type EffacerUnTag = (tag: Tag) => Promise<void>

export type SupprimerUnTagPorts = {
  readonly lireUnTagActif: LireUnTagActif
  readonly effacer: EffacerUnTag
}
