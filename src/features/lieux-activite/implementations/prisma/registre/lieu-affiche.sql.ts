import { Prisma } from '@/generated/prisma/client'

export const inscriptionDuLieu = (lieu: string): Prisma.Sql =>
  Prisma.sql`LEFT JOIN main.lieu_inclusion ri ON ri.structure_coop_id = ${Prisma.raw(lieu)}.id AND ri.deleted_at IS NULL`

export const visibleSurLaCarte = (lieu: string): Prisma.Sql =>
  Prisma.sql`COALESCE(ri.visible_pour_cartographie_nationale, ${Prisma.raw(lieu)}.visible_pour_cartographie_nationale)`

export const JOINTURE_DE_L_INSCRIPTION = Prisma.sql`
  ${inscriptionDuLieu('s')}
  LEFT JOIN main.adresse ra ON ra.id = ri.adresse_id`

export const NOM_AFFICHE = Prisma.sql`COALESCE(ri.nom, s.nom)`

export const VOIE_DU_REGISTRE = Prisma.sql`CONCAT_WS(' ', ra.numero_voie, NULLIF(ra.repetition, ''), ra.nom_voie)`

const duRegistreSinonDeLaCoop = (
  registre: Prisma.Sql,
  coop: Prisma.Sql,
): Prisma.Sql =>
  Prisma.sql`CASE WHEN ra.id IS NULL THEN ${coop} ELSE ${registre} END`

export const VOIE_AFFICHEE = duRegistreSinonDeLaCoop(
  VOIE_DU_REGISTRE,
  Prisma.sql`s.adresse`,
)

export const CODE_POSTAL_AFFICHE = duRegistreSinonDeLaCoop(
  Prisma.sql`ra.code_postal`,
  Prisma.sql`s.code_postal`,
)

export const COMMUNE_AFFICHEE = duRegistreSinonDeLaCoop(
  Prisma.sql`ra.nom_commune`,
  Prisma.sql`s.commune`,
)

export const CODE_INSEE_AFFICHE = duRegistreSinonDeLaCoop(
  Prisma.sql`ra.code_insee`,
  Prisma.sql`s.code_insee`,
)

export const DERNIERE_ECRITURE = Prisma.sql`GREATEST(s.modification, ri.updated_at_carto, ri.updated_at_coop, ri.updated_at_min)`

export const normaliseePourLaRecherche = (colonne: Prisma.Sql): Prisma.Sql =>
  Prisma.sql`NULLIF(regexp_replace(lower(unaccent(${colonne})), '[\\s-]', '', 'g'), '')`
