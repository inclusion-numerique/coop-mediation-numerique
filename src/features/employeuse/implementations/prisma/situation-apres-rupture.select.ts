import type { Prisma } from '@/generated/prisma/client'
import { employeuseSelect } from './employeuse.select'

export const contratsDeLaPersonneSelect = {
  contrats: { select: { dateDebut: true, dateRupture: true } },
} satisfies Prisma.PersonneMainSelect

export type ContratsDeLaPersonnePayload = Prisma.PersonneMainGetPayload<{
  select: typeof contratsDeLaPersonneSelect
}>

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
