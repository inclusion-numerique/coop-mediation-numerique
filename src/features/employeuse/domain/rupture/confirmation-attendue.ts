import { isBefore } from '@/libraries/date'
import { failure, type Result, success } from '@/libraries/result'
import type { Employeuse } from '../employeuse'
import {
  AucuneConfirmationAttendue,
  type EchecDeLaConfirmationAttendue,
  UtilisateurIntrouvable,
} from '../errors'
import { type Jour, jourAParis, lendemain } from './jour'
import {
  type ContratDeLaPersonne,
  debutDuJourAParis,
  ruptureSansContratActif,
} from './rupture-sans-contrat'

export type SituationApresRupture = {
  readonly employeuseConfirmeeLe: Date | null
  readonly contrats: readonly ContratDeLaPersonne[]
  readonly employeuseActuelle: Employeuse | null
}

export type RuptureAConfirmer = {
  readonly rupture: Date
  readonly du: Jour
  readonly au: Jour
}

export type EmployeuseAConfirmer =
  | { readonly _tag: 'Rattachee'; readonly employeuse: Employeuse }
  | { readonly _tag: 'SansEmployeuse' }

export type ConfirmationAttendue = {
  readonly rupture: RuptureAConfirmer
  readonly employeuse: EmployeuseAConfirmer
  readonly confirmationPrecedenteLe: Date | null
}

const employeuseAConfirmer = (
  employeuse: Employeuse | null,
): EmployeuseAConfirmer =>
  employeuse === null
    ? { _tag: 'SansEmployeuse' }
    : { _tag: 'Rattachee', employeuse }

const confirmeeDepuis = (confirmeeLe: Date | null, rupture: Date): boolean =>
  confirmeeLe !== null && !isBefore(confirmeeLe, debutDuJourAParis(rupture))

export const confirmationAttendue = ({
  situation,
  maintenant,
}: {
  readonly situation: SituationApresRupture | null
  readonly maintenant: Date
}): Result<ConfirmationAttendue, EchecDeLaConfirmationAttendue> => {
  if (situation === null) {
    return failure(UtilisateurIntrouvable())
  }

  const rupture = ruptureSansContratActif({
    contrats: situation.contrats,
    maintenant,
  })

  return rupture === null ||
    confirmeeDepuis(situation.employeuseConfirmeeLe, rupture)
    ? failure(AucuneConfirmationAttendue())
    : success({
        rupture: {
          rupture,
          du: lendemain(rupture),
          au: jourAParis(maintenant),
        },
        employeuse: employeuseAConfirmer(situation.employeuseActuelle),
        confirmationPrecedenteLe: situation.employeuseConfirmeeLe,
      })
}
