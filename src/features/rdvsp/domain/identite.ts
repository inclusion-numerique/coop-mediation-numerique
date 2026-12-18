import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'

export const PrenomExterne = defineModel(
  z.string().trim().min(1).brand<'PrenomExterne'>(),
)
export type PrenomExterne = Model.TypeOf<typeof PrenomExterne>

export const NomExterne = defineModel(
  z.string().trim().min(1).brand<'NomExterne'>(),
)
export type NomExterne = Model.TypeOf<typeof NomExterne>

export const EmailExterne = defineModel(
  z.string().trim().toLowerCase().pipe(z.email()).brand<'EmailExterne'>(),
)
export type EmailExterne = Model.TypeOf<typeof EmailExterne>

export const TelephoneExterne = defineModel(
  z.string().trim().min(1).brand<'TelephoneExterne'>(),
)
export type TelephoneExterne = Model.TypeOf<typeof TelephoneExterne>

export const AdresseExterne = defineModel(
  z.string().trim().min(1).brand<'AdresseExterne'>(),
)
export type AdresseExterne = Model.TypeOf<typeof AdresseExterne>

export const ComplementAdresseExterne = defineModel(
  z.string().trim().min(1).brand<'ComplementAdresseExterne'>(),
)
export type ComplementAdresseExterne = Model.TypeOf<
  typeof ComplementAdresseExterne
>

export const NumeroAllocataireExterne = defineModel(
  z.string().trim().min(1).brand<'NumeroAllocataireExterne'>(),
)
export type NumeroAllocataireExterne = Model.TypeOf<
  typeof NumeroAllocataireExterne
>

export const CaisseAffiliationExterne = defineModel(
  z.string().trim().min(1).brand<'CaisseAffiliationExterne'>(),
)
export type CaisseAffiliationExterne = Model.TypeOf<
  typeof CaisseAffiliationExterne
>

export const CodeInseeExterne = defineModel(
  z.string().trim().min(1).brand<'CodeInseeExterne'>(),
)
export type CodeInseeExterne = Model.TypeOf<typeof CodeInseeExterne>

export const CodePostalExterne = defineModel(
  z.string().trim().min(1).brand<'CodePostalExterne'>(),
)
export type CodePostalExterne = Model.TypeOf<typeof CodePostalExterne>

export const NomDeCommuneExterne = defineModel(
  z.string().trim().min(1).brand<'NomDeCommuneExterne'>(),
)
export type NomDeCommuneExterne = Model.TypeOf<typeof NomDeCommuneExterne>

export const AnneeDeNaissanceExterne = defineModel(
  z.number().int().brand<'AnneeDeNaissanceExterne'>(),
)
export type AnneeDeNaissanceExterne = Model.TypeOf<
  typeof AnneeDeNaissanceExterne
>
