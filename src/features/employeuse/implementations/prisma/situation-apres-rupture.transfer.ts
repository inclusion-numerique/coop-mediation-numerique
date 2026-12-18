import type { SituationApresRupture } from '../../domain/rupture/confirmation-attendue'
import {
  type ContratDeLaPersonne,
  etatDuContrat,
} from '../../domain/rupture/rupture-sans-contrat'
import { employeuseToDomain } from './employeuse.transfer'
import type {
  ContratsDeLaPersonnePayload,
  SituationApresRupturePayload,
} from './situation-apres-rupture.select'

export const contratsDeLaPersonne = (
  personne: ContratsDeLaPersonnePayload | null,
): readonly ContratDeLaPersonne[] =>
  (personne?.contrats ?? []).map(({ dateDebut, dateRupture }) => ({
    debut: dateDebut,
    etat: etatDuContrat(dateRupture),
  }))

export const situationApresRuptureToDomain = (
  user: SituationApresRupturePayload,
): SituationApresRupture | null =>
  user.mediateur === null
    ? null
    : {
        employeuseConfirmeeLe: user.mediateur.employeuseConfirmeeLe,
        contrats: contratsDeLaPersonne(user.personneMain),
        employeuseActuelle: user.personneMain?.employeuseActuelle
          ? employeuseToDomain(
              user.personneMain.employeuseActuelle.structureAdministrative,
            )
          : null,
      }
