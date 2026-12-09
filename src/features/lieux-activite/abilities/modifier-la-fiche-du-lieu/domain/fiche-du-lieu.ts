import type { NomAffiche } from '@/libraries/nom-affiche'
import type { LieuCompare } from '../../../domain/differences'
import type { Lieu } from '../../../domain/lieu'
import type { PartageDuLieu } from './partage-du-lieu'

export type FicheDuLieu = {
  readonly lieu: Lieu
  readonly auteurDerniereModification: NomAffiche | null
  readonly derniereModificationCoop: Date
  readonly coop: LieuCompare
  readonly partage: PartageDuLieu
}
