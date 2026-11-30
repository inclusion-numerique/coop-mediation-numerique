import type { ChampsAEnvoyer } from '../../domain/champs-a-envoyer'

export type ChampsAEnvoyerBruts = {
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
        commune: {
          codeInsee: residence.commune.codeInsee,
          codePostal: residence.commune.codePostal,
          nom: residence.commune.commune,
        },
      }),
})
