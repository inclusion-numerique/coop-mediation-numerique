import type { Residence } from '@/features/beneficiaire/domain/champs-partages'
import type { Email } from '@/features/beneficiaire/domain/email'
import type { Nom } from '@/features/beneficiaire/domain/nom'
import type { Prenom } from '@/features/beneficiaire/domain/prenom'
import type { Telephone } from '@/libraries/telephone'

export type ChampsAEnvoyer = {
  readonly prenom?: Prenom
  readonly nom?: Nom
  readonly telephone?: Telephone
  readonly email?: Email
  readonly residence?: Residence
}
