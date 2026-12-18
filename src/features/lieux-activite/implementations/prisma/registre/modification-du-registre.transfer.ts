import {
  coopCartographieNationaleSource,
  minCartographieNationaleSource,
} from '@/features/lieux-activite/domain/cartographie-nationale/sources'
import {
  type DerniereModification,
  ModifieParSource,
  SourceCartographie,
} from '../../../domain/registre/tracabilite'
import type { InscriptionPourLaFiche } from './fiche-du-registre.select'

type EcritureTierce = {
  readonly date: Date
  readonly source: SourceCartographie
}

const ecrite = (
  date: Date | null,
  source: SourceCartographie,
): readonly EcritureTierce[] =>
  // Stryker disable next-line ConditionalExpression,ArrayDeclaration: une écriture sans date ne l’emporte jamais sur la coop
  date == null ? [] : [{ date, source }]

const ecritureDeLaCarto = (
  source: string | null,
  date: Date | null,
): readonly EcritureTierce[] => {
  const tierce = SourceCartographie.safe(source ?? '')

  return tierce == null || tierce === coopCartographieNationaleSource
    ? []
    : ecrite(date, tierce)
}

const ecritureDeMIN = (date: Date | null): readonly EcritureTierce[] =>
  ecrite(date, SourceCartographie(minCartographieNationaleSource))

const plusRecente = (
  une: EcritureTierce | null,
  autre: EcritureTierce,
): EcritureTierce => (une == null || autre.date > une.date ? autre : une)

export const derniereModificationExterne = (
  inscription: Pick<
    InscriptionPourLaFiche,
    'source' | 'updatedAtCarto' | 'updatedAtMin'
  >,
  modificationCoop: Date,
): DerniereModification | null => {
  const derniere = [
    ...ecritureDeLaCarto(inscription.source, inscription.updatedAtCarto),
    ...ecritureDeMIN(inscription.updatedAtMin),
  ].reduce<EcritureTierce | null>(plusRecente, null)

  return derniere != null && derniere.date > modificationCoop
    ? ModifieParSource(derniere.date, derniere.source)
    : null
}
