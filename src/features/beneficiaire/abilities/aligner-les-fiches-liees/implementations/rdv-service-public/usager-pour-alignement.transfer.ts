import { RdvUserId } from '@/features/beneficiaire/domain/rdv-user-id'
import {
  type ChampsBruts,
  champsPartages,
} from '@/features/beneficiaire/implementations/rdv-service-public/champs-partages.transfer'
import type { UsagerPourAlignement } from '../../domain/alignement'

export type UsagerExterneLu = {
  readonly rdvUserId: number
  readonly champs: ChampsBruts
  readonly estUnProche: boolean
  readonly luLe: Date
}

export const usagerPourAlignement =
  (maintenant: Date) =>
  (usager: UsagerExterneLu): UsagerPourAlignement => ({
    rdvUserId: RdvUserId(usager.rdvUserId),
    champs: champsPartages(maintenant)(usager.champs),
    estUnProche: usager.estUnProche,
    luLe: usager.luLe,
  })
