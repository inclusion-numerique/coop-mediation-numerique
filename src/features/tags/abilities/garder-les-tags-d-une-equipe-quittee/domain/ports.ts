import type {
  CoordinateurId,
  Essaimage,
  LireLesTagsDetenus,
  MediateurId,
  TagDuCoordinateur,
} from '../../../domain'

export type Paire = {
  readonly mediateurId: MediateurId
  readonly coordinateurId: CoordinateurId
}

export type EquipeQuittee = {
  readonly resteMembre: boolean
  readonly coordonneLEquipe: boolean
  readonly tagsEmployes: readonly TagDuCoordinateur[]
}

export type LireLEquipeQuittee = (paire: Paire) => Promise<EquipeQuittee>

export type AppliquerLEssaimage = (essaimage: Essaimage) => Promise<void>

export type GarderLesTagsDUneEquipeQuitteePorts = {
  readonly lireLEquipeQuittee: LireLEquipeQuittee
  readonly lireLesTagsDetenus: LireLesTagsDetenus
  readonly appliquerLEssaimage: AppliquerLEssaimage
}
