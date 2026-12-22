import { z } from 'zod'

const NOM_LONGUEUR_MIN = 3
export const NOM_LONGUEUR_MAX = 80
export const DESCRIPTION_LONGUEUR_MAX = 280

export const CreationDeTagValidation = z.object({
  nom: z
    .string()
    .trim()
    .min(
      NOM_LONGUEUR_MIN,
      `Le nom du tag doit faire plus de ${NOM_LONGUEUR_MIN} caractères`,
    )
    .max(
      NOM_LONGUEUR_MAX,
      `Le nom du tag doit faire moins de ${NOM_LONGUEUR_MAX} caractères`,
    ),
  description: z
    .string()
    .max(
      DESCRIPTION_LONGUEUR_MAX,
      `La description du tag doit faire moins de ${DESCRIPTION_LONGUEUR_MAX} caractères`,
    )
    .nullable(),
  visibilite: z.discriminatedUnion('_tag', [
    z.object({ _tag: z.literal('Personnel') }),
    z.object({ _tag: z.literal('Equipe'), coordinateurId: z.guid() }),
    z.object({ _tag: z.literal('Departemental') }),
  ]),
})

export type ValeursDeCreationDeTag = z.input<typeof CreationDeTagValidation>
