import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'

const ROLE_PROTEGE = 'Admin'

const rolesUtilisateur = ['User', ROLE_PROTEGE] as const

export const RoleUtilisateur = defineModel(
  z.enum(rolesUtilisateur).brand<'RoleUtilisateur'>(),
)

export type RoleUtilisateur = Model.TypeOf<typeof RoleUtilisateur>

export const estRoleProtege = (role: RoleUtilisateur): boolean =>
  role === ROLE_PROTEGE
