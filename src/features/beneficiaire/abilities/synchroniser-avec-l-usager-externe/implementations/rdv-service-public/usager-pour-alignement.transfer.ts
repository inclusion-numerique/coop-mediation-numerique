import { RdvUserId } from '@/features/beneficiaire/domain/rdv-user-id'
import type { UsagerPourAlignement } from '../../domain/champs-partages'
import { type ChampsBruts, champsPartages } from './champs-partages.transfer'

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
