import { AnneeNaissance } from '@/features/beneficiaire/domain/annee-naissance'
import type {
  ChampsPartages,
  Residence,
} from '@/features/beneficiaire/domain/champs-partages'
import { CommuneResidence } from '@/features/beneficiaire/domain/commune-residence'
import { Email } from '@/features/beneficiaire/domain/email'
import { NOM_MAX_LENGTH, Nom } from '@/features/beneficiaire/domain/nom'
import {
  PRENOM_MAX_LENGTH,
  Prenom,
} from '@/features/beneficiaire/domain/prenom'
import { Telephone } from '@/libraries/telephone'

export type ChampsBruts = {
  readonly prenom: string | null
  readonly nom: string | null
  readonly telephone: string | null
  readonly email: string | null
  readonly anneeNaissance: number | null
  readonly adresse: string | null
  readonly commune: string | null
  readonly codePostal: string | null
  readonly codeInsee: string | null
}

const ANNEE_DE_NAISSANCE_ABSENTE_DE_RDVSP = 1900

const tronque = (valeur: string, longueurMax: number): string =>
  valeur.trim().slice(0, longueurMax)

const residence = ({
  adresse,
  commune,
  codePostal,
  codeInsee,
}: ChampsBruts): Residence | null =>
  adresse === null || adresse.trim() === ''
    ? null
    : {
        adresse: adresse.trim(),
        commune:
          commune === null || codePostal === null || codeInsee === null
            ? null
            : CommuneResidence.safe({ commune, codePostal, codeInsee }),
      }

export const champsPartages =
  (maintenant: Date) =>
  (champs: ChampsBruts): ChampsPartages => ({
    prenom: champs.prenom
      ? Prenom.safe(tronque(champs.prenom, PRENOM_MAX_LENGTH))
      : null,
    nom: champs.nom ? Nom.safe(tronque(champs.nom, NOM_MAX_LENGTH)) : null,
    telephone: champs.telephone ? Telephone.safe(champs.telephone) : null,
    email: champs.email ? Email.safe(champs.email) : null,
    anneeNaissance:
      champs.anneeNaissance === null ||
      champs.anneeNaissance <= ANNEE_DE_NAISSANCE_ABSENTE_DE_RDVSP
        ? null
        : AnneeNaissance(maintenant).safe(champs.anneeNaissance),
    residence: residence(champs),
  })
