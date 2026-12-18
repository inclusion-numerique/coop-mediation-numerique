import {
  AdresseExterne,
  CaisseAffiliationExterne,
  CodeInseeExterne,
  CodePostalExterne,
  ComplementAdresseExterne,
  NomDeCommuneExterne,
  NomExterne,
  NumeroAllocataireExterne,
} from './identite'
import type { CommuneUsager, CoordonneesUsager } from './usager'

export type CoordonneesBrutes = {
  readonly adresse: string | null
  readonly complementAdresse: string | null
  readonly numeroAllocataire: string | null
  readonly caisseAffiliation: string | null
  readonly nomNaissance: string | null
  readonly codeInsee: string | null
  readonly codePostal: string | null
  readonly nomDeCommune: string | null
}

const communeDe = ({
  codeInsee,
  codePostal,
  nomDeCommune,
}: CoordonneesBrutes): CommuneUsager | null => {
  const code = CodeInseeExterne.safe(codeInsee)
  return code === null
    ? null
    : {
        codeInsee: code,
        codePostal: CodePostalExterne.safe(codePostal),
        nom: NomDeCommuneExterne.safe(nomDeCommune),
      }
}

export const coordonneesDeLUsager = (
  brutes: CoordonneesBrutes,
): CoordonneesUsager => ({
  adresse: AdresseExterne.safe(brutes.adresse),
  complementAdresse: ComplementAdresseExterne.safe(brutes.complementAdresse),
  numeroAllocataire: NumeroAllocataireExterne.safe(brutes.numeroAllocataire),
  caisseAffiliation: CaisseAffiliationExterne.safe(brutes.caisseAffiliation),
  nomNaissance: NomExterne.safe(brutes.nomNaissance),
  commune: communeDe(brutes),
})
