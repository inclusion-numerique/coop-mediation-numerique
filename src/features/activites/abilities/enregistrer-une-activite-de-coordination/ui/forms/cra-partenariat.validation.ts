import z from 'zod'
import { CraDateValidation } from '@/features/activites/ui/forms/date-du-cra.validation'

const natureValues = [
  'ParcoursUsager',
  'Subvention',
  'CoordinationDepartementale',
  'RDVElu',
  'Autre',
] as const

const echelonTerritorialValues = [
  'Communal',
  'Intercommunal',
  'Departemental',
  'Regional',
  'National',
] as const

const typeStructurePartenairesValues = [
  'Commune',
  'Epci',
  'Departement',
  'Region',
  'Association',
  'Entreprise',
  'Hub',
  'Etat',
  'Groupement',
  'Autre',
] as const

export const CraPartenariatValidation = z
  .object({
    id: z.guid().nullish(),
    coordinateurId: z.guid(),
    date: CraDateValidation,
    nom: z.string().nullish(),
    naturePartenariat: z
      .array(z.enum(natureValues), {
        error: 'Veuillez renseigner au moins une nature de partenariat',
      })
      .min(1, 'Veuillez renseigner au moins une nature de partenariat'),
    naturePartenariatAutre: z.string().nullish(),
    echelonTerritorial: z.enum(echelonTerritorialValues).nullish(),
    structuresPartenaires: z
      .array(
        z.object({
          nom: z
            .string({
              error: 'Veuillez renseigner le nom de la structure partenaire',
            })
            .min(1, 'Veuillez renseigner le nom de la structure partenaire'),
          type: z.enum(typeStructurePartenairesValues, {
            error: 'Veuillez renseigner le type de la structure partenaire',
          }),
          typeAutre: z.string().nullish(),
        }),
      )
      .min(1, 'Au moins une structure partenaire est requise'),
    tags: z.array(z.object({ id: z.guid() })).default([]),
    notes: z.string().nullish(),
  })
  .superRefine((data, ctx) => {
    if (
      data.naturePartenariat.includes('Autre') &&
      !data.naturePartenariatAutre?.trim()
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['naturePartenariatAutre'],
        message: 'Veuillez préciser la nature du partenariat',
      })
    }

    data.structuresPartenaires.forEach((structure, index) => {
      if (structure.type === 'Autre' && !structure.typeAutre?.trim()) {
        ctx.addIssue({
          code: 'custom',
          path: ['structuresPartenaires', index, 'typeAutre'],
          message: 'Veuillez préciser le type de structure',
        })
      }
    })
  })

export type CraPartenariatData = z.infer<typeof CraPartenariatValidation>
