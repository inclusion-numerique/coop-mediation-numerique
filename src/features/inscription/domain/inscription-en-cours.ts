import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'

export const RoleDuCompte = defineModel(
  z.enum(['User', 'Admin']).brand('RoleDuCompte'),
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
