import type { InscriptionPourLaFiche } from './fiche-du-registre.select'

export type HorodatagesDeSource = Pick<
  InscriptionPourLaFiche,
  'updatedAtCarto' | 'updatedAtCoop' | 'updatedAtMin'
>

// Stryker disable MethodExpression,ConditionalExpression,EqualityOperator: une date absente ou égale ne l’emporte jamais sur la date de la coop
export const derniereEcriture = (
  inscription: HorodatagesDeSource | null,
  modificationCoop: Date,
): Date =>
  new Date(
    Math.max(
      modificationCoop.getTime(),
      ...[
        inscription?.updatedAtCarto,
        inscription?.updatedAtCoop,
        inscription?.updatedAtMin,
      ]
        .filter((date): date is Date => date != null)
        .map((date) => date.getTime()),
    ),
  )
// Stryker restore all
