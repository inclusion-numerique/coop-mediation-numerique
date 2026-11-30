import type {
  EmailExterne,
  NomExterne,
  PrenomExterne,
  TelephoneExterne,
} from './identite'
import type { Usager } from './usager'

export type ChampsPartages = {
  readonly prenom: PrenomExterne | null
  readonly nom: NomExterne | null
  readonly telephone: TelephoneExterne | null
  readonly email: EmailExterne | null
  readonly anneeNaissance: number | null
  readonly adresse: string | null
  readonly commune: string | null
  readonly codePostal: string | null
  readonly codeInsee: string | null
}

export const champsPartagesDeLUsager = (usager: Usager): ChampsPartages => ({
  prenom: usager.prenom,
  nom: usager.nom,
  telephone: usager.telephone,
  email: usager.email,
  anneeNaissance: usager.dateNaissance?.getUTCFullYear() ?? null,
  adresse: usager.coordonnees.adresse,
  commune: usager.coordonnees.commune?.nom ?? null,
  codePostal: usager.coordonnees.commune?.codePostal ?? null,
  codeInsee: usager.coordonnees.commune?.codeInsee ?? null,
})

export const modificationDeLUsager = ({
  reference,
  recu,
  modifieLe,
}: {
  readonly reference: Usager
  readonly recu: Usager
  readonly modifieLe: Date | null
}) => ({
  rdvUserId: recu.id,
  estUnProche: recu.responsableId !== null,
  reference: champsPartagesDeLUsager(reference),
  recu: champsPartagesDeLUsager(recu),
  modifieLe,
})

export type ChampsAEnvoyer = {
  readonly prenom?: string
  readonly nom?: string
  readonly telephone?: string
  readonly email?: string
  readonly adresse?: string
  readonly commune?: string
  readonly codePostal?: string
  readonly codeInsee?: string
}
