import { prismaClient } from '@/configuration/prisma'
import { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import { Email } from '@/features/beneficiaire/domain/email'
import { Nom } from '@/features/beneficiaire/domain/nom'
import { Prenom } from '@/features/beneficiaire/domain/prenom'
import { Prisma } from '@/generated/prisma/client'
import { Telephone } from '@/libraries/telephone'
import { IdentifiantDeDoublon } from '../../domain/beneficiaire-doublon'
import type { DetecterDoublons } from '../../domain/ports'

type DoublonBrut = {
  a_id: string
  a_nom: string
  a_prenom: string
  a_telephone: string | null
  a_email: string | null
  a_creation: string
  b_id: string
  b_nom: string
  b_prenom: string
  b_telephone: string | null
  b_email: string | null
  b_creation: string
}

const correspondanceDuNom = (fuzzyMatching: boolean): Prisma.Sql =>
  fuzzyMatching
    ? Prisma.sql`(CASE WHEN a.nom_search IS NOT NULL AND b.nom_search IS NOT NULL AND similarity(a.nom_search, b.nom_search) > 0.4 THEN 1 ELSE 0 END)`
    : Prisma.sql`(CASE WHEN a.nom_search IS NOT NULL AND b.nom_search IS NOT NULL AND a.nom_search = b.nom_search THEN 1 ELSE 0 END)`

const correspondanceDuPrenom = (fuzzyMatching: boolean): Prisma.Sql =>
  fuzzyMatching
    ? Prisma.sql`(CASE WHEN a.prenom_search IS NOT NULL AND b.prenom_search IS NOT NULL AND similarity(a.prenom_search, b.prenom_search) > 0.4 THEN 1 ELSE 0 END)`
    : Prisma.sql`(CASE WHEN a.prenom_search IS NOT NULL AND b.prenom_search IS NOT NULL AND a.prenom_search = b.prenom_search THEN 1 ELSE 0 END)`

const beneficiairesComparables = (
  mediateurId: string,
): Prisma.Sql => Prisma.sql`
  WITH "all" AS (
    SELECT
      id,
      nom,
      prenom,
      telephone,
      email,
      creation,
      NULLIF(regexp_replace(lower(unaccent(nom)), '[\\s-]', '', 'g'), '') as nom_search,
      NULLIF(regexp_replace(lower(unaccent(prenom)), '[\\s-]', '', 'g'), '') as prenom_search,
      NULLIF(lower(regexp_replace(unaccent(telephone), '\\s', '', 'g')), '') as telephone_search,
      NULLIF(TRIM(lower(unaccent(email))), '') as email_search
    FROM "beneficiaires"
    WHERE mediateur_id = ${mediateurId}::uuid
      AND anonyme = false
      AND suppression IS NULL
    ORDER BY nom ASC, creation DESC
  )`

const doublonsBruts = (
  mediateurId: string,
  fuzzyMatching: boolean,
): Promise<DoublonBrut[]> => prismaClient.$queryRaw<DoublonBrut[]>`
  ${beneficiairesComparables(mediateurId)}
  SELECT
    a.id as a_id,
    a.nom as a_nom,
    a.prenom as a_prenom,
    a.telephone as a_telephone,
    a.email as a_email,
    a.creation as a_creation,
    b.id as b_id,
    b.nom as b_nom,
    b.prenom as b_prenom,
    b.telephone as b_telephone,
    b.email as b_email,
    b.creation as b_creation
  FROM "all" a
  JOIN "all" b ON a.id < b.id
  WHERE
    (
      ${correspondanceDuNom(fuzzyMatching)} +
      ${correspondanceDuPrenom(fuzzyMatching)} +
      (CASE WHEN a.telephone_search IS NOT NULL AND b.telephone_search IS NOT NULL AND a.telephone_search = b.telephone_search THEN 1 ELSE 0 END) +
      (CASE WHEN a.email_search IS NOT NULL AND b.email_search IS NOT NULL AND a.email_search = b.email_search THEN 1 ELSE 0 END)
    ) >= 2
  ORDER BY a_nom ASC, b_nom ASC
  `

const toDoublonEntry = (entry: {
  id: string
  nom: string
  prenom: string
  telephone: string | null
  email: string | null
  creation: string
}) => ({
  id: BeneficiaireId(entry.id),
  nom: Nom(entry.nom),
  prenom: Prenom(entry.prenom),
  telephone: entry.telephone ? Telephone(entry.telephone) : null,
  email: entry.email ? Email(entry.email) : null,
  creation: new Date(entry.creation),
})

const doublonDe = (brut: DoublonBrut) => ({
  id: IdentifiantDeDoublon(`${brut.a_id}-${brut.b_id}`),
  a: toDoublonEntry({
    id: brut.a_id,
    nom: brut.a_nom,
    prenom: brut.a_prenom,
    telephone: brut.a_telephone,
    email: brut.a_email,
    creation: brut.a_creation,
  }),
  b: toDoublonEntry({
    id: brut.b_id,
    nom: brut.b_nom,
    prenom: brut.b_prenom,
    telephone: brut.b_telephone,
    email: brut.b_email,
    creation: brut.b_creation,
  }),
})

export const detecterDoublons: DetecterDoublons = async ({
  mediateurId,
  fuzzyMatching = true,
}) => {
  const duplicates = (await doublonsBruts(mediateurId, fuzzyMatching)).map(
    doublonDe,
  )
  return { count: duplicates.length, duplicates }
}
