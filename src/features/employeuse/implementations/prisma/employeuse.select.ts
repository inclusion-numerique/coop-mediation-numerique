import type { Prisma } from '@/generated/prisma/client'

export const employeuseSelect = {
  id: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  denominationSirene: true,
  denominationAntenne: true,
  siret: true,
  rna: true,
  contact: true,
  adresse: {
    select: {
      numeroVoie: true,
      repetition: true,
      nomVoie: true,
      codePostal: true,
      codeInsee: true,
      nomCommune: true,
    },
  },
} satisfies Prisma.StructureAdministrativeMainSelect

export const personneEmployeuseSelect = {
  affectationsEmploi: {
    select: {
      source: true,
      estActive: true,
      createdAt: true,
      structureAdministrative: { select: employeuseSelect },
    },
  },
  contrats: {
    select: {
      dateDebut: true,
      dateFin: true,
      dateRupture: true,
      structureAdministrative: { select: employeuseSelect },
    },
  },
} satisfies Prisma.PersonneMainSelect

export type PersonneEmployeusePayload = Prisma.PersonneMainGetPayload<{
  select: typeof personneEmployeuseSelect
}>

export const personneEmployeuseActuelleSelect = {
  employeuseActuelle: {
    select: {
      source: true,
      structureAdministrative: { select: employeuseSelect },
    },
  },
  contrats: personneEmployeuseSelect.contrats,
} satisfies Prisma.PersonneMainSelect

export type PersonneEmployeuseActuellePayload = Prisma.PersonneMainGetPayload<{
  select: typeof personneEmployeuseActuelleSelect
}>

export type EmployeuseRow = Prisma.StructureAdministrativeMainGetPayload<{
  select: typeof employeuseSelect
}>
