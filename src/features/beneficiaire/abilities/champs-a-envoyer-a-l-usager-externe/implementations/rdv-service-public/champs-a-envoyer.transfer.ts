import type { ChampsAEnvoyer } from '../../domain/champs-a-envoyer'

export type ChampsAEnvoyerBruts = {
  readonly prenom?: string
  readonly nom?: string
  readonly telephone?: string
  readonly email?: string
  readonly adresse?: string
  readonly commune?: string
  readonly codePostal?: string
  readonly codeInsee?: string
}

export const champsAEnvoyerBruts = ({
  prenom,
  nom,
  telephone,
  email,
  residence,
}: ChampsAEnvoyer): ChampsAEnvoyerBruts => ({
  ...(prenom === undefined ? {} : { prenom }),
  ...(nom === undefined ? {} : { nom }),
  ...(telephone === undefined ? {} : { telephone }),
  ...(email === undefined ? {} : { email }),
  ...(residence === undefined ? {} : { adresse: residence.adresse }),
  ...(residence?.commune == null
    ? {}
    : {
        commune: residence.commune.commune,
        codePostal: residence.commune.codePostal,
        codeInsee: residence.commune.codeInsee,
      }),
})
