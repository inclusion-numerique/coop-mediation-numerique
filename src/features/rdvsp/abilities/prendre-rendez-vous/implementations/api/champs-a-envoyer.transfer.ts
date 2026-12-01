import type { ChampsAEnvoyer } from '../../../../domain/champs-partages'
import {
  AdresseExterne,
  CodeInseeExterne,
  CodePostalExterne,
  EmailExterne,
  NomDeCommuneExterne,
  NomExterne,
  PrenomExterne,
  TelephoneExterne,
} from '../../../../domain/identite'
import type { CommuneUsager } from '../../../../domain/usager'

export type ChampsAEnvoyerSimples = {
  readonly prenom?: string
  readonly nom?: string
  readonly telephone?: string
  readonly email?: string
  readonly adresse?: string
  readonly commune?: {
    readonly codeInsee: string
    readonly codePostal: string
    readonly nom: string
  }
}

const valeur = <T>(
  brute: string | undefined,
  construire: (valeur: string) => T | null,
): T | null => (brute === undefined ? null : construire(brute))

const communeExterne = (
  commune: ChampsAEnvoyerSimples['commune'],
): CommuneUsager | null => {
  const codeInsee = valeur(commune?.codeInsee, CodeInseeExterne.safe)
  return codeInsee === null
    ? null
    : {
        codeInsee,
        codePostal: valeur(commune?.codePostal, CodePostalExterne.safe),
        nom: valeur(commune?.nom, NomDeCommuneExterne.safe),
      }
}

export const champsAEnvoyerExternes = (
  champs: ChampsAEnvoyerSimples,
): ChampsAEnvoyer => {
  const prenom = valeur(champs.prenom, PrenomExterne.safe)
  const nom = valeur(champs.nom, NomExterne.safe)
  const telephone = valeur(champs.telephone, TelephoneExterne.safe)
  const email = valeur(champs.email, EmailExterne.safe)
  const adresse = valeur(champs.adresse, AdresseExterne.safe)
  const commune = communeExterne(champs.commune)

  return {
    ...(prenom === null ? {} : { prenom }),
    ...(nom === null ? {} : { nom }),
    ...(telephone === null ? {} : { telephone }),
    ...(email === null ? {} : { email }),
    ...(adresse === null ? {} : { adresse }),
    ...(commune === null ? {} : { commune }),
  }
}
