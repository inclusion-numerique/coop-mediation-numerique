import type {
  EtapeDInscription,
  ValeurDEtapeDInscription,
} from './etape-d-inscription'
import {
  conseillerNumeriqueDeLInscription,
  type InscriptionEtat,
  type ProgressionEtapes,
  profilDeLInscription,
} from './etat-de-l-inscription'
import {
  etapeSuivante,
  type InscriptionContexte,
  premiereEtape,
} from './parcours-d-inscription'
import type { TypeDeParcours } from './type-de-parcours'

export type ContexteParcours = {
  readonly flowType: TypeDeParcours
  readonly hasLieuxActivite: boolean
}

const porteFranchie: Partial<
  Record<ValeurDEtapeDInscription, (progression: ProgressionEtapes) => boolean>
> = {
  'choisir-role': () => true,
}

const etapeFranchie = (
  step: EtapeDInscription,
  etat: InscriptionEtat,
): boolean => {
  if (etat._tag === 'NonDemarree') {
    return false
  }
  const value: ValeurDEtapeDInscription = step
  return porteFranchie[value]?.(etat.progression) ?? false
}

const avancer = (
  step: EtapeDInscription,
  etat: InscriptionEtat,
  contexte: InscriptionContexte,
): EtapeDInscription => {
  const suivante = etapeFranchie(step, etat)
    ? etapeSuivante(step, contexte)
    : null
  return suivante === null ? step : avancer(suivante, etat, contexte)
}

export const prochaineEtape = (
  etat: InscriptionEtat,
  { flowType, hasLieuxActivite }: ContexteParcours,
): EtapeDInscription => {
  const contexte: InscriptionContexte = {
    flowType,
    profil: profilDeLInscription(etat),
    hasLieuxActivite,
    isConseillerNumerique: conseillerNumeriqueDeLInscription(etat),
  }

  return avancer(premiereEtape(contexte), etat, contexte)
}
