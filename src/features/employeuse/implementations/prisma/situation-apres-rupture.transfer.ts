import type { Prisma } from '@/generated/prisma/client'
import type { SituationApresRupture } from '../../domain/rupture/confirmation-attendue'
import {
  type ContratDeLaPersonne,
  etatDuContrat,
} from '../../domain/rupture/rupture-sans-contrat'
import { employeuseSelect, employeuseToDomain } from './employeuse.transfer'

export const contratsDeLaPersonneSelect = {
  contrats: { select: { dateDebut: true, dateRupture: true } },
} satisfies Prisma.PersonneMainSelect

type ContratsDeLaPersonnePayload = Prisma.PersonneMainGetPayload<{
  select: typeof contratsDeLaPersonneSelect
}>

export const contratsDeLaPersonne = (
  personne: ContratsDeLaPersonnePayload | null,
): readonly ContratDeLaPersonne[] =>
  (personne?.contrats ?? []).map(({ dateDebut, dateRupture }) => ({
    debut: dateDebut,
    etat: etatDuContrat(dateRupture),
  }))

export const situationApresRuptureSelect = {
  mediateur: { select: { employeuseConfirmeeLe: true } },
  personneMain: {
    select: {
      ...contratsDeLaPersonneSelect,
      employeuseActuelle: {
        select: { structureAdministrative: { select: employeuseSelect } },
      },
    },
  },
} satisfies Prisma.UserSelect

export type SituationApresRupturePayload = Prisma.UserGetPayload<{
  select: typeof situationApresRuptureSelect
}>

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
