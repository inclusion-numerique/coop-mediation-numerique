import { prismaClient } from '@/configuration/prisma'
import { Prisma } from '@/generated/prisma/client'
import { lieuExploitableSql } from '../../../../implementations/prisma/lieu-exploitable.sql'
import {
  inscriptionDuLieu,
  visibleSurLaCarte,
} from '../../../../implementations/prisma/registre/lieu-affiche.sql'
import {
  type Aidant,
  type LieuPublie,
  LieuPublieSchema,
} from '../../domain/lieu-publie'

export const lieuxPublies = async ({
  ids,
  dispositifProgrammeNational,
}: {
  readonly ids: readonly string[]
  readonly dispositifProgrammeNational?: string
}): Promise<(LieuPublie & { aidants?: Aidant[] })[]> => {
  const lignes = await prismaClient.$queryRaw<
    (Record<string, unknown> & { aidants?: Aidant[] })[]
  >`
  WITH base AS (
    SELECT structures.id,
      NULLIF(structures.siret, '') AS pivot,
      structures.nom,
      jsonb_strip_nulls(
        jsonb_build_object(
          'voie', structures.adresse,
          'complement_adresse', NULLIF(structures.complement_adresse, ''),
          'code_postal', structures.code_postal,
          'code_insee', structures.code_insee,
          'commune', structures.commune
        )
      ) AS adresse,
      jsonb_strip_nulls(
        jsonb_build_object(
          'latitude', structures.latitude,
          'longitude', structures.longitude
        )
      ) AS localisation,
      NULLIF(structures.typologies, '{}') AS typologies,
      jsonb_strip_nulls(
        jsonb_build_object(
          'telephone', NULLIF(structures.telephone, ''),
          'courriels', NULLIF(structures.courriels, '{}'),
          'site_web', NULLIF(structures.site_web, '{}')
        )
      ) AS contact,
      NULLIF(structures.horaires, '') AS horaires,
      jsonb_strip_nulls(
        jsonb_build_object(
          'resume', NULLIF(structures.presentation_resume, ''),
          'detail', NULLIF(structures.presentation_detail, '')
        )
      ) AS presentation,
      'Coop numérique' AS source,
      NULLIF(structures.itinerance, '{}') AS itinerance,
      structures.modification AS "date_maj",
      NULLIF(structures.services, '{}') AS services,
      NULLIF(structures.publics_specifiquement_adresses, '{}') AS publics_specifiquement_adresses,
      NULLIF(structures.prise_en_charge_specifique, '{}') AS prise_en_charge_specifique,
      NULLIF(structures.frais_a_charge, '{}') AS frais_a_charge,
      -- Ce que le lieu porte, plus le dispositif conseiller numérique que la
      -- coop est seule à savoir dériver. La colonne n'est pas de la saisie mais
      -- de la donnée de référence, en lecture seule : la jeter ferait dire à la
      -- carte autre chose que ce que la fiche montre.
      NULLIF(
        structures.dispositif_programmes_nationaux
          || CASE
               WHEN COUNT(CASE WHEN conseillers.user_id IS NOT NULL THEN 1 END) > 0
               THEN ARRAY['Conseillers numériques']::"coop"."dispositif_programme_national"[]
               ELSE '{}'::"coop"."dispositif_programme_national"[]
             END,
        '{}'
      ) AS dispositif_programmes_nationaux,
      NULLIF(structures.formations_labels, '{}') AS formations_labels,
      NULLIF(structures.autres_formations_labels, '{}') AS autres_formations_labels,
      NULLIF(structures.modalites_acces, '{}') AS modalites_acces,
      NULLIF(structures.modalites_accompagnement, '{}') AS modalites_accompagnement,
      NULLIF(structures.fiche_acces_libre, '') AS fiche_acces_libre,
      NULLIF(structures.prise_rdv, '') AS prise_rdv,
      COALESCE(
          jsonb_agg(
            jsonb_strip_nulls(jsonb_build_object(
              'nom', users.name,
              'courriel', users.email,
              'telephone', NULLIF(users.phone, ''),
              'id', users.id
            ))
          ) FILTER (WHERE users.id IS NOT NULL),
          '[]'::jsonb
        ) AS aidants
      FROM lieu_inclusion structures
        ${inscriptionDuLieu('structures')}
        LEFT JOIN mediateurs_en_activite ON structures.id = mediateurs_en_activite.structure_id
          AND mediateurs_en_activite.suppression IS NULL
          AND mediateurs_en_activite.fin_activite IS NULL
        LEFT JOIN mediateurs ON mediateurs_en_activite.mediateur_id = mediateurs.id AND mediateurs.is_visible = TRUE
        LEFT JOIN users ON mediateurs.user_id = users.id AND users.deleted IS NULL
        -- Dispositif conseiller numérique dérivé de main (affectation idposte active) : un
        -- ensemble d'identifiants distincts, donc une jointure qui ne démultiplie aucune ligne
        -- de l'agrégat.
        LEFT JOIN (
          SELECT p.coop_id AS user_id
          FROM main.conseiller_numerique_en_poste cn
          JOIN main.personne p ON p.id = cn.personne_id
          WHERE p.coop_id IS NOT NULL
        ) conseillers ON conseillers.user_id = users.id
    WHERE ${lieuExploitableSql('structures')}
      AND ${visibleSurLaCarte('structures')} IS true
      -- Un lieu qui n'annonce aucun service n'oriente personne : la carte le
      -- retient jusqu'à ce qu'il en déclare un. La garde se tient ici plutôt
      -- qu'à la saisie, où exiger un service avant de rendre le lieu visible
      -- fermait la seule porte menant aux champs qui les renseignent.
      AND COALESCE(array_length(structures.services, 1), 0) > 0
    GROUP BY structures.id
  )
  SELECT *
  FROM base
      ${
        ids.length > 0 || dispositifProgrammeNational
          ? Prisma.sql`WHERE ${
              ids.length > 0
                ? Prisma.sql`id IN (${Prisma.join(ids.map((id) => Prisma.sql`${id}::uuid`))})`
                : Prisma.empty
            } ${
              ids.length > 0 && dispositifProgrammeNational
                ? Prisma.sql`AND`
                : Prisma.empty
            } ${
              dispositifProgrammeNational
                ? Prisma.sql`${dispositifProgrammeNational}::"coop"."dispositif_programme_national" = ANY(dispositif_programmes_nationaux)`
                : Prisma.empty
            }`
          : Prisma.empty
      }
  `

  return lignes
    .map(({ aidants, ...lieu }) => {
      const publie = LieuPublieSchema.safeParse(lieu)

      return publie.success
        ? { ...publie.data, ...(aidants == null ? {} : { aidants }) }
        : null
    })
    .filter((lieu) => lieu !== null)
}
