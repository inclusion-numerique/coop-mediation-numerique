import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'

export const RoleDuCompte = defineModel(
  z.enum(['User', 'Admin']).brand<'RoleDuCompte'>(),
)

export type RoleDuCompte = Model.TypeOf<typeof RoleDuCompte>

const ADMINISTRATEUR = RoleDuCompte('Admin')

export const inscriptionEnCours = ({
  role,
  inscriptionValidee,
}: {
  readonly role: RoleDuCompte
  readonly inscriptionValidee: string | Date | null
}): boolean => !inscriptionValidee && role !== ADMINISTRATEUR

export type AnomalieDInscription =
  | { readonly _tag: 'ResteeALaPremiereEtape' }
  | { readonly _tag: 'ValideeSansCompteDeRole' }

export const anomalieDInscription = ({
  role,
  inscriptionValidee,
  aUnCompteDeRole,
}: {
  readonly role: RoleDuCompte
  readonly inscriptionValidee: string | Date | null
  readonly aUnCompteDeRole: boolean
}): AnomalieDInscription | null => {
  if (role === ADMINISTRATEUR || aUnCompteDeRole) {
    return null
  }

  return inscriptionEnCours({ role, inscriptionValidee })
    ? { _tag: 'ResteeALaPremiereEtape' }
    : { _tag: 'ValideeSansCompteDeRole' }
}
