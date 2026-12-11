import { Prisma } from '@/generated/prisma/client'
import {
  type EmployeuseDesActivites,
  EmployeuseId,
  NomDeCommune,
  NomDeStructure,
  type PerimetreDesActivites,
} from '../../../domain'
import { dansLaPeriodeDAppartenance } from './periode-d-appartenance.sql'

export const employeusesDesActivites = ({
  mediateurs,
  coordinateurId,
}: PerimetreDesActivites): Prisma.Sql => Prisma.sql`
  SELECT DISTINCT act.structure_employeuse_main_id AS id
  FROM activites act
  WHERE act.mediateur_id = ANY(${[...mediateurs]}::uuid[])
    AND act.suppression IS NULL
    AND ${dansLaPeriodeDAppartenance(coordinateurId)}`

export const colonnesDeLEmployeuse = {
  id: true,
  denominationAntenne: true,
  denominationSirene: true,
  adresse: { select: { nomCommune: true } },
} satisfies Prisma.StructureAdministrativeMainSelect

type LigneDEmployeuse = Prisma.StructureAdministrativeMainGetPayload<{
  select: typeof colonnesDeLEmployeuse
}>

const nomDe = ({
  denominationAntenne,
  denominationSirene,
}: LigneDEmployeuse): NomDeStructure | null => {
  const nom = denominationAntenne ?? denominationSirene
  return nom === null ? null : NomDeStructure(nom)
}

export const employeuseDesActivitesDe = (
  ligne: LigneDEmployeuse,
): EmployeuseDesActivites => ({
  id: EmployeuseId(ligne.id),
  nom: nomDe(ligne),
  commune:
    ligne.adresse === null ? null : NomDeCommune(ligne.adresse.nomCommune),
})
