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
  [
    inscription?.updatedAtCarto,
    inscription?.updatedAtCoop,
    inscription?.updatedAtMin,
  ]
    .filter((date): date is Date => date != null)
    .reduce((plus, date) => (date > plus ? date : plus), modificationCoop)
// Stryker restore all
