import type { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import type {
  ChampsPartages,
  FicheLiee,
} from '@/features/beneficiaire/domain/champs-partages'
import {
  type Comparaison,
  egaux,
  type Fiabilite,
  identiques,
  memeNom,
  memeResidence,
  nomFiable,
  toujoursFiable,
} from '@/features/beneficiaire/domain/fusion-a-trois-voies'
import type { MediateurId } from '@/features/beneficiaire/domain/mediateur-id'
import { estUnUsagerSupprime } from '@/features/beneficiaire/domain/nom-altere'
import { type EchecTechnique, type Result, success } from '@/libraries/result'
import type { ChampsAEnvoyer } from './champs-a-envoyer'
import type { ChampsAEnvoyerALUsagerExternePorts } from './ports'

const aEnvoyer = <T>(
  coop: T | null,
  reference: T | null,
  memes: Comparaison<T>,
  fiable: Fiabilite<T>,
): T | null =>
  coop === null || !fiable(coop) || egaux(coop, reference, memes) ? null : coop

const champsDeLaFiche = (
  fiche: FicheLiee,
  reference: ChampsPartages,
  estUnProche: boolean,
): ChampsAEnvoyer => {
  if (estUnUsagerSupprime(fiche.champs)) {
    return {}
  }

  const prenom = aEnvoyer(
    fiche.champs.prenom,
    reference.prenom,
    memeNom,
    nomFiable,
  )
  const nom = aEnvoyer(fiche.champs.nom, reference.nom, memeNom, nomFiable)
  const telephone = estUnProche
    ? null
    : aEnvoyer(
        fiche.champs.telephone,
        reference.telephone,
        identiques,
        toujoursFiable,
      )
  const email = estUnProche
    ? null
    : aEnvoyer(fiche.champs.email, reference.email, identiques, toujoursFiable)
  const residence = aEnvoyer(
    fiche.champs.residence,
    reference.residence,
    memeResidence,
    toujoursFiable,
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
  ({ lireLaFiche }: ChampsAEnvoyerALUsagerExternePorts) =>
  async ({
    beneficiaireId,
    mediateurId,
    reference,
    estUnProche,
    maintenant,
  }: {
    readonly beneficiaireId: BeneficiaireId
    readonly mediateurId: MediateurId
    readonly reference: ChampsPartages
    readonly estUnProche: boolean
    readonly maintenant: Date
  }): Promise<Result<ChampsAEnvoyer, EchecTechnique>> => {
    const fiche = await lireLaFiche({ beneficiaireId, mediateurId, maintenant })

    if (!fiche.success) {
      return fiche
    }

    return success(
      fiche.data === null
        ? {}
        : champsDeLaFiche(fiche.data, reference, estUnProche),
    )
  }
