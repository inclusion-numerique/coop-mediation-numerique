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

const communeExterne = (
  commune: ChampsAEnvoyerSimples['commune'],
): CommuneUsager | null => {
  if (commune === undefined) {
    return null
  }

  const codeInsee = CodeInseeExterne.safe(commune.codeInsee)
  return codeInsee === null
    ? null
    : {
        codeInsee,
        codePostal: CodePostalExterne.safe(commune.codePostal),
        nom: NomDeCommuneExterne.safe(commune.nom),
      }
}

export const champsAEnvoyerExternes = (
  champs: ChampsAEnvoyerSimples,
): ChampsAEnvoyer => {
  const prenom = PrenomExterne.safe(champs.prenom)
  const nom = NomExterne.safe(champs.nom)
  const telephone = TelephoneExterne.safe(champs.telephone)
  const email = EmailExterne.safe(champs.email)
  const adresse = AdresseExterne.safe(champs.adresse)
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
