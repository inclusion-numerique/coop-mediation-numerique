import type { RdvUserId } from '@/features/beneficiaire/domain/rdv-user-id'
import type { EchecTechnique } from '@/libraries/result'

export type IdentiteIncomplete = {
  readonly _tag: 'IdentiteIncomplete'
  readonly rdvUserId: RdvUserId
}

export const IdentiteIncomplete = (
  rdvUserId: RdvUserId,
): IdentiteIncomplete => ({
  _tag: 'IdentiteIncomplete',
  rdvUserId,
})

export type MotifDEcart = EchecTechnique | IdentiteIncomplete

export type EchecDeCreerOuFusionnerDepuisUsagerExterne = never
