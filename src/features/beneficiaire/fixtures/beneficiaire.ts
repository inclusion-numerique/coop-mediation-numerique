import { v4 } from 'uuid'
import type { Prisma } from '@/generated/prisma/client'

type Donnees = Partial<Prisma.BeneficiaireUncheckedCreateInput>

const identiteParDefaut = (data: Donnees) => ({
  attributionsAleatoires: data.attributionsAleatoires ?? false,
  telephone: data.telephone ?? null,
  pasDeTelephone: data.pasDeTelephone ?? null,
  email: data.email ?? null,
  anneeNaissance: data.anneeNaissance ?? null,
  genre: data.genre ?? null,
  trancheAge: data.trancheAge ?? null,
  statutSocial: data.statutSocial ?? null,
  notes: data.notes ?? null,
})

const residenceParDefaut = (data: Donnees) => ({
  adresse: data.adresse ?? null,
  commune: data.commune ?? null,
  communeCodePostal: data.communeCodePostal ?? null,
  communeCodeInsee: data.communeCodeInsee ?? null,
})

const historiqueParDefaut = (data: Donnees) => ({
  ...(data.creation === undefined ? {} : { creation: data.creation }),
  ...(data.modification === undefined
    ? {}
    : { modification: data.modification }),
  suppression: data.suppression ?? null,
  ...(data.accompagnements === undefined
    ? {}
    : { accompagnements: data.accompagnements }),
})

const defautsDe = (data: Donnees, anonyme: boolean) =>
  ({
    anonyme,
    ...identiteParDefaut(data),
    ...residenceParDefaut(data),
    ...historiqueParDefaut(data),
  }) satisfies Donnees

export const beneficiaire = <
  T extends Donnees & {
    prenom: string
    nom: string
    mediateurId: string
  },
>(
  data: T,
) => {
  const { id, ...rest } = data
  return {
    id: id ?? v4(),
    ...rest,
    ...defautsDe(data, data.anonyme ?? false),
  }
}

export const beneficiaireAnonyme = <
  T extends Donnees & {
    prenom?: null
    nom?: null
    mediateurId: string
  },
>(
  data: T,
) => {
  const { id, ...rest } = data
  return { id: id ?? v4(), ...rest, ...defautsDe(data, true) }
}
