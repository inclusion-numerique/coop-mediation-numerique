import type { UsagerId } from './identifiants/usager-id'
import type {
  AdresseExterne,
  CaisseAffiliationExterne,
  CodeInseeExterne,
  CodePostalExterne,
  ComplementAdresseExterne,
  EmailExterne,
  NomDeCommuneExterne,
  NomExterne,
  NumeroAllocataireExterne,
  PrenomExterne,
  TelephoneExterne,
} from './identite'

export type CommuneUsager = {
  readonly codeInsee: CodeInseeExterne
  readonly codePostal: CodePostalExterne | null
  readonly nom: NomDeCommuneExterne | null
}

export type CoordonneesUsager = {
  readonly adresse: AdresseExterne | null
  readonly complementAdresse: ComplementAdresseExterne | null
  readonly numeroAllocataire: NumeroAllocataireExterne | null
  readonly caisseAffiliation: CaisseAffiliationExterne | null
  readonly nomNaissance: NomExterne | null
  readonly commune: CommuneUsager | null
}

export type Usager = {
  readonly id: UsagerId
  readonly prenom: PrenomExterne
  readonly nom: NomExterne
  readonly email: EmailExterne | null
  readonly telephone: TelephoneExterne | null
  readonly telephoneFormate: TelephoneExterne | null
  readonly dateNaissance: Date | null
  readonly creation: Date | null
  readonly invitationCreee: Date | null
  readonly invitationAcceptee: Date | null
  readonly coordonnees: CoordonneesUsager
  readonly responsableId: UsagerId | null
  readonly notifierParEmail: boolean
  readonly notifierParSms: boolean
}
