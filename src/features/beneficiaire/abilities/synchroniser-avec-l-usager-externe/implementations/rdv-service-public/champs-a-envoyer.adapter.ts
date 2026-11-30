import { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import { type EchecTechnique, type Result, success } from '@/libraries/result'
import { champsAEnvoyerALUsagerExterne } from '../../domain/champs-a-envoyer'
import type { LireLaFiche } from '../../domain/ports'
import {
  type ChampsAEnvoyerBruts,
  champsAEnvoyerBruts,
} from './champs-a-envoyer.transfer'
import { type ChampsBruts, champsPartages } from './champs-partages.transfer'

export type DemandeDeChampsAEnvoyer = {
  readonly beneficiaireId: string
  readonly reference: ChampsBruts
  readonly estUnProche: boolean
  readonly maintenant: Date
}

export const champsAEnvoyerDepuisLaFiche =
  (lireLaFiche: LireLaFiche) =>
  async ({
    beneficiaireId,
    reference,
    estUnProche,
    maintenant,
  }: DemandeDeChampsAEnvoyer): Promise<
    Result<ChampsAEnvoyerBruts, EchecTechnique>
  > => {
    const champs = await champsAEnvoyerALUsagerExterne({ lireLaFiche })({
      beneficiaireId: BeneficiaireId(beneficiaireId),
      reference: champsPartages(maintenant)(reference),
      estUnProche,
      maintenant,
    })

    return champs.success ? success(champsAEnvoyerBruts(champs.data)) : champs
  }
