import type {
  ChampPartage,
  ChampsPartages,
  FicheLiee,
} from '@/features/beneficiaire/domain/champs-partages'
import type { RdvUserId } from '@/features/beneficiaire/domain/rdv-user-id'

export type UsagerPourAlignement = {
  readonly rdvUserId: RdvUserId
  readonly champs: ChampsPartages
  readonly estUnProche: boolean
  readonly luLe: Date
}

export type FicheAAligner = FicheLiee & { readonly rdvUserId: RdvUserId }

export type ReleveDAlignement = {
  readonly fiches: number
  readonly fichesModifiees: number
  readonly versLaCoop: Readonly<Record<ChampPartage, number>>
  readonly versRdv: Readonly<Record<ChampPartage, number>>
}
