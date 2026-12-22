import type { LireUnTagActif, Tag } from '../../../domain'

export type EnregistrerLaModification = (tag: Tag) => Promise<void>

export type ModifierUnTagPorts = {
  readonly lireUnTagActif: LireUnTagActif
  readonly enregistrer: EnregistrerLaModification
}
