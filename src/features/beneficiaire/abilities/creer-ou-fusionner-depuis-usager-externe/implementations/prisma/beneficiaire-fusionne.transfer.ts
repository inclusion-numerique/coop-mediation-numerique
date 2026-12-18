import { Adresse } from '@/features/beneficiaire/domain/adresse'
import { AnneeNaissance } from '@/features/beneficiaire/domain/annee-naissance'
import { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import { Email } from '@/features/beneficiaire/domain/email'
import { MediateurId } from '@/features/beneficiaire/domain/mediateur-id'
import { Nom } from '@/features/beneficiaire/domain/nom'
import { Prenom } from '@/features/beneficiaire/domain/prenom'
import type { Prisma } from '@/generated/prisma/client'
import { Telephone } from '@/libraries/telephone'
import type { MergedBeneficiaire } from '../../domain/usager-externe'
import type { beneficiaireFusionneSelect } from './beneficiaire-fusionne.select'

type BeneficiaireFusionneEnBase = Prisma.BeneficiaireGetPayload<{
  select: typeof beneficiaireFusionneSelect
}>

export type BeneficiaireFusionneLu = {
  readonly beneficiaire: MergedBeneficiaire
  readonly invalides: readonly string[]
}

const invalide = (brut: unknown, decode: unknown): boolean =>
  brut !== null && decode === null

export const versBeneficiaireFusionne = (
  ligne: BeneficiaireFusionneEnBase,
  maintenant: Date,
): BeneficiaireFusionneLu => {
  const beneficiaire: MergedBeneficiaire = {
    id: BeneficiaireId(ligne.id),
    nom: Nom.safe(ligne.nom),
    prenom: Prenom.safe(ligne.prenom),
    email: Email.safe(ligne.email),
    telephone: Telephone.safe(ligne.telephone),
    mediateurId: MediateurId(ligne.mediateurId),
    adresse: Adresse.safe(ligne.adresse),
    anneeNaissance: AnneeNaissance(maintenant).safe(ligne.anneeNaissance),
    commune: ligne.commune,
  }
  return {
    beneficiaire,
    invalides: (
      ['nom', 'prenom', 'email', 'telephone', 'anneeNaissance'] as const
    ).filter((champ) => invalide(ligne[champ], beneficiaire[champ])),
  }
}
