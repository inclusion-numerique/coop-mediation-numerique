import type { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import { type EchecTechnique, type Result, success } from '@/libraries/result'
import type {
  ChampsAEnvoyer,
  ChampsPartages,
  FicheLiee,
} from './champs-partages'
import {
  type Comparaison,
  egaux,
  identiques,
  memeResidence,
} from './fusion-a-trois-voies'
import type { LireLaFiche } from './ports'

const aEnvoyer = <T>(
  coop: T | null,
  reference: T | null,
  memes: Comparaison<T>,
): T | null => (coop === null || egaux(coop, reference, memes) ? null : coop)

const champsDeLaFiche = (
  fiche: FicheLiee,
  reference: ChampsPartages,
  estUnProche: boolean,
): ChampsAEnvoyer => {
  const prenom = aEnvoyer(fiche.champs.prenom, reference.prenom, identiques)
  const nom = aEnvoyer(fiche.champs.nom, reference.nom, identiques)
  const telephone = estUnProche
    ? null
    : aEnvoyer(fiche.champs.telephone, reference.telephone, identiques)
  const email = estUnProche
    ? null
    : aEnvoyer(fiche.champs.email, reference.email, identiques)
  const residence = aEnvoyer(
    fiche.champs.residence,
    reference.residence,
    memeResidence,
  )

  return {
    ...(prenom === null ? {} : { prenom }),
    ...(nom === null ? {} : { nom }),
    ...(telephone === null ? {} : { telephone }),
    ...(email === null ? {} : { email }),
    ...(residence === null ? {} : { residence }),
  }
}

export const champsAEnvoyerALUsagerExterne =
  ({ lireLaFiche }: { readonly lireLaFiche: LireLaFiche }) =>
  async ({
    beneficiaireId,
    reference,
    estUnProche,
    maintenant,
  }: {
    readonly beneficiaireId: BeneficiaireId
    readonly reference: ChampsPartages
    readonly estUnProche: boolean
    readonly maintenant: Date
  }): Promise<Result<ChampsAEnvoyer, EchecTechnique>> => {
    const fiche = await lireLaFiche({ beneficiaireId, maintenant })

    if (!fiche.success) return fiche

    return success(
      fiche.data === null
        ? {}
        : champsDeLaFiche(fiche.data, reference, estUnProche),
    )
  }
