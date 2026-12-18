import {
  estRoleProtege,
  type RetraitDuContact,
  RoleProtege,
} from '@/features/utilisateurs/domain'
import {
  type EchecTechnique,
  failure,
  type Result,
  success,
} from '@/libraries/result'
import type { CompteAFusionner } from './compte-a-fusionner'
import {
  CibleSupprimee,
  type EchecDeFusionnerDesComptes,
  FusionSurLeMemeCompte,
} from './errors'
import { type PlanDeFusion, planDeFusion } from './plan-de-fusion'

export type FusionAutorisee = {
  readonly source: CompteAFusionner
  readonly cible: CompteAFusionner
  readonly plan: PlanDeFusion
}

export const autoriserFusion = (
  source: CompteAFusionner,
  cible: CompteAFusionner,
  maintenant: Date,
): Result<FusionAutorisee, EchecDeFusionnerDesComptes> => {
  if (source.id === cible.id) {
    return failure(FusionSurLeMemeCompte())
  }
  if (cible.supprime) {
    return failure(CibleSupprimee())
  }
  if (estRoleProtege(source.role)) {
    return failure(RoleProtege(source.id, source.role))
  }
  if (estRoleProtege(cible.role)) {
    return failure(RoleProtege(cible.id, cible.role))
  }
  return success({
    source,
    cible,
    plan: planDeFusion(source, cible, maintenant),
  })
}

type RetraitDeLaSource =
  | { readonly _tag: 'Retire'; readonly retrait: RetraitDuContact }
  | { readonly _tag: 'NonRetire'; readonly echec: EchecTechnique }

export type FusionEffectuee = FusionAutorisee & {
  readonly retraitDeLaSource: RetraitDeLaSource
}
