import {
  type AdresseExterne,
  AnneeDeNaissanceExterne,
  type EmailExterne,
  type NomExterne,
  type PrenomExterne,
  type TelephoneExterne,
} from './identite'
import type { CommuneUsager, Usager } from './usager'

export type ChampsPartages = {
  readonly prenom: PrenomExterne | null
  readonly nom: NomExterne | null
  readonly telephone: TelephoneExterne | null
  readonly email: EmailExterne | null
  readonly anneeNaissance: AnneeDeNaissanceExterne | null
  readonly adresse: AdresseExterne | null
  readonly commune: CommuneUsager | null
}

export const champsPartagesDeLUsager = (usager: Usager): ChampsPartages => ({
  prenom: usager.prenom,
  nom: usager.nom,
  telephone: usager.telephone,
  email: usager.email,
  anneeNaissance:
    usager.dateNaissance === null
      ? null
      : AnneeDeNaissanceExterne(usager.dateNaissance.getUTCFullYear()),
  adresse: usager.coordonnees.adresse,
  commune: usager.coordonnees.commune,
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
  readonly prenom?: PrenomExterne
  readonly nom?: NomExterne
  readonly telephone?: TelephoneExterne
  readonly email?: EmailExterne
  readonly adresse?: AdresseExterne
  readonly commune?: CommuneUsager
}
