import { z } from 'zod'

const MatchingEtablissementSchema = z.object({
  activite_principale: z.string(),
  adresse: z.string(),
  code_postal: z.string().nullish(),
  commune: z.string(),
  est_siege: z.boolean(),
  etat_administratif: z.string(),
  libelle_commune: z.string(),
  liste_enseignes: z.array(z.string()).nullish(),
  siret: z.string(),
})

const ComplementsSchema = z.object({
  est_association: z.boolean().nullish(),
  est_ess: z.boolean().nullish(),
  est_siae: z.boolean().nullish(),
})

const UniteLegaleSchema = z.object({
  siren: z.string(),
  nom_complet: z.string(),
  nom_raison_sociale: z.string().nullish(),
  nature_juridique: z.string(),
  matching_etablissements: z.array(MatchingEtablissementSchema),
  complements: ComplementsSchema.nullish(),
})

export const RechercheApiResponseSchema = z.object({
  results: z.array(UniteLegaleSchema),
  total_results: z.number(),
})

export type MatchingEtablissement = z.infer<typeof MatchingEtablissementSchema>

export type UniteLegale = z.infer<typeof UniteLegaleSchema>

export type RechercheApiResponse = z.infer<typeof RechercheApiResponseSchema>
