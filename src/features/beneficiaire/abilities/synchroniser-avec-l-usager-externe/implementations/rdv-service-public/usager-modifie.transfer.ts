import { RdvUserId } from '@/features/beneficiaire/domain/rdv-user-id'
import type { UsagerModifie } from '../../domain/champs-partages'
import { type ChampsBruts, champsPartages } from './champs-partages.transfer'

export type UsagerExterneModifie = {
  readonly rdvUserId: number
  readonly estUnProche: boolean
  readonly reference: ChampsBruts
  readonly recu: ChampsBruts
  readonly modifieLe: Date | null
}

export const usagerModifie = (
  usager: UsagerExterneModifie,
  maintenant: Date,
): UsagerModifie => ({
  rdvUserId: RdvUserId(usager.rdvUserId),
  estUnProche: usager.estUnProche,
  reference: champsPartages(maintenant)(usager.reference),
  recu: champsPartages(maintenant)(usager.recu),
  modifieLe: usager.modifieLe,
})
