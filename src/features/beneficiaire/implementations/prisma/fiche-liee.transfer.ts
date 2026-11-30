import { Adresse } from '@/features/beneficiaire/domain/adresse'
import { AnneeNaissance } from '@/features/beneficiaire/domain/annee-naissance'
import { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import type {
  FicheLiee,
  Residence,
} from '@/features/beneficiaire/domain/champs-partages'
import { CommuneResidence } from '@/features/beneficiaire/domain/commune-residence'
import { Email } from '@/features/beneficiaire/domain/email'
import { MediateurId } from '@/features/beneficiaire/domain/mediateur-id'
import { Nom } from '@/features/beneficiaire/domain/nom'
import { Prenom } from '@/features/beneficiaire/domain/prenom'
import { Telephone } from '@/libraries/telephone'

export type LigneDeFicheLiee = {
  readonly id: string
  readonly mediateurId: string
  readonly prenom: string | null
  readonly nom: string | null
  readonly telephone: string | null
  readonly email: string | null
  readonly anneeNaissance: number | null
  readonly adresse: string | null
  readonly commune: string | null
  readonly communeCodePostal: string | null
  readonly communeCodeInsee: string | null
  readonly modification: Date
}

const communeDeLaLigne = ({
  commune,
  communeCodePostal,
  communeCodeInsee,
}: LigneDeFicheLiee): CommuneResidence | null =>
  commune === null || communeCodePostal === null || communeCodeInsee === null
    ? null
    : CommuneResidence.safe({
        commune,
        codePostal: communeCodePostal,
        codeInsee: communeCodeInsee,
      })

const residenceDeLaLigne = (ligne: LigneDeFicheLiee): Residence | null => {
  const adresse = ligne.adresse === null ? null : Adresse.safe(ligne.adresse)
  return adresse === null ? null : { adresse, commune: communeDeLaLigne(ligne) }
}

export const ficheLiee =
  (maintenant: Date) =>
  (ligne: LigneDeFicheLiee): FicheLiee => ({
    id: BeneficiaireId(ligne.id),
    mediateurId: MediateurId(ligne.mediateurId),
    champs: {
      prenom: ligne.prenom === null ? null : Prenom.safe(ligne.prenom),
      nom: ligne.nom === null ? null : Nom.safe(ligne.nom),
      telephone:
        ligne.telephone === null ? null : Telephone.safe(ligne.telephone),
      email: ligne.email === null ? null : Email.safe(ligne.email),
      anneeNaissance:
        ligne.anneeNaissance === null
          ? null
          : AnneeNaissance(maintenant).safe(ligne.anneeNaissance),
      residence: residenceDeLaLigne(ligne),
    },
    modifieeLe: ligne.modification,
  })
