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

const siPresent =
  <T>(construire: { readonly safe: (valeur: string) => T | null }) =>
  (valeur: string | null): T | null =>
    valeur === null ? null : construire.safe(valeur)

const communeDe = ({
  codeInsee,
  codePostal,
  nomDeCommune,
}: CoordonneesBrutes): CommuneUsager | null => {
  const code = siPresent(CodeInseeExterne)(codeInsee)
  return code === null
    ? null
    : {
        codeInsee: code,
        codePostal: siPresent(CodePostalExterne)(codePostal),
        nom: siPresent(NomDeCommuneExterne)(nomDeCommune),
      }
}

export const coordonneesDeLUsager = (
  brutes: CoordonneesBrutes,
): CoordonneesUsager => ({
  adresse: siPresent(AdresseExterne)(brutes.adresse),
  complementAdresse: siPresent(ComplementAdresseExterne)(
    brutes.complementAdresse,
  ),
  numeroAllocataire: siPresent(NumeroAllocataireExterne)(
    brutes.numeroAllocataire,
  ),
  caisseAffiliation: siPresent(CaisseAffiliationExterne)(
    brutes.caisseAffiliation,
  ),
  nomNaissance: siPresent(NomExterne)(brutes.nomNaissance),
  commune: communeDe(brutes),
})
