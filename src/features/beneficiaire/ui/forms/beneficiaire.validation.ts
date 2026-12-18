import z from 'zod'
import { anneeNaissanceValidation } from '@/features/beneficiaire/domain/annee-naissance'
import { genres as genreValues } from '@/features/beneficiaire/domain/genre'
import {
  LONGUEUR_MAXIMALE_DES_NOTES,
  NOTES_TROP_LONGUES,
} from '@/features/beneficiaire/domain/notes'
import { statutsSociaux as statutSocialValues } from '@/features/beneficiaire/domain/statut-social'
import { tranchesAge as trancheAgeValues } from '@/features/beneficiaire/domain/tranche-age'
import { AdresseBanValidation } from '@/libraries/adresse'
import { telephoneCanonique } from '@/libraries/telephone'

const telephoneValidation = z
  .string()
  .nullish()
  .transform((saisie, ctx) => {
    if (saisie == null || saisie.trim() === '') {
      return null
    }
    const canonique = telephoneCanonique(saisie)
    if (canonique == null) {
      ctx.addIssue({
        // Stryker disable next-line StringLiteral: zod ne lit pas ce code, seul le message parvient au formulaire
        code: 'custom',
        message:
          'Veuillez renseigner un numéro valide (e.g. 04 55 66 77 88 ou +32 470 12 34 56)',
      })
      return z.NEVER
    }
    return canonique
  })
  .optional()

export const BeneficiaireValidation = z.object({
  id: z.guid().nullish(),
  prenom: z
    .string({
      error: 'Veuillez renseigner un prénom',
    })
    .trim()
    .min(1),
  nom: z
    .string({
      error: 'Veuillez renseigner un nom',
    })
    .trim()
    .min(1),
  telephone: telephoneValidation,
  pasDeTelephone: z.boolean().nullish(),
  email: z
    .union([
      z.email(
        'Veuillez renseigner une adresse email valide. Exemple : prenom.nom@domaine.fr',
      ),
      z
        .string()
        .max(0)
        .transform((value) => value || null),
      z.null(),
    ])
    .optional(),
  anneeNaissance: anneeNaissanceValidation(new Date()),
  adresse: z.string().nullish(),
  dejaAccompagne: z.boolean().nullish(),
  communeResidence: AdresseBanValidation.nullish(),
  genre: z.enum(genreValues).nullish(),
  trancheAge: z.enum(trancheAgeValues).nullish(),
  statutSocial: z.enum(statutSocialValues).nullish(),
  notes: z
    .string()
    .max(LONGUEUR_MAXIMALE_DES_NOTES, NOTES_TROP_LONGUES)
    .nullish(),
})

export type BeneficiaireData = z.infer<typeof BeneficiaireValidation>
