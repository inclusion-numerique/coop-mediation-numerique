import type { Meta, StoryObj } from '@storybook/react'
import { Adresse } from '@/features/beneficiaire/domain/adresse'
import { AnneeNaissance } from '@/features/beneficiaire/domain/annee-naissance'
import { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import { CommuneResidence } from '@/features/beneficiaire/domain/commune-residence'
import { Email } from '@/features/beneficiaire/domain/email'
import { Genre } from '@/features/beneficiaire/domain/genre'
import { MediateurId } from '@/features/beneficiaire/domain/mediateur-id'
import { Nom } from '@/features/beneficiaire/domain/nom'
import { Notes } from '@/features/beneficiaire/domain/notes'
import { Prenom } from '@/features/beneficiaire/domain/prenom'
import { StatutSocial } from '@/features/beneficiaire/domain/statut-social'
import { TrancheAge } from '@/features/beneficiaire/domain/tranche-age'
import { Telephone } from '@/libraries/telephone'
import { presentBeneficiaireAModifier } from '../presenters/modifier-beneficiaire.presenter'
import { ModifierBeneficiairePage } from './ModifierBeneficiairePage'

const meta: Meta<typeof ModifierBeneficiairePage> = {
  title: 'Pages/Bénéficiaire/Modifier un bénéficiaire',
  component: ModifierBeneficiairePage,
  args: {
    save: async () => ({
      success: true as const,
      data: { id: '36929ed7-3b6f-4ed3-9924-b5e1a6c27096' },
    }),
  },
}

export default meta

type Story = StoryObj<typeof ModifierBeneficiairePage>

export const FicheComplete: Story = {
  name: 'Fiche complète',
  args: {
    view: presentBeneficiaireAModifier({
      id: BeneficiaireId('36929ed7-3b6f-4ed3-9924-b5e1a6c27096'),
      mediateurId: MediateurId('303381cc-3da7-433d-a553-1a5f76465989'),
      prenom: Prenom('Jean'),
      nom: Nom('Maximal'),
      email: Email('jean.maximal@example.com'),
      anneeNaissance: AnneeNaissance(new Date('2026-06-15'))(1980),
      notes: Notes('Notes de Jean Maximal'),
      genre: Genre('Masculin'),
      trancheAge: TrancheAge('QuaranteCinquanteNeuf'),
      adresse: Adresse('1 rue de la Paix'),
      telephone: Telephone('+33123456789'),
      pasDeTelephone: false,
      statutSocial: StatutSocial('EnEmploi'),
      communeResidence: CommuneResidence({
        commune: 'Paris',
        codePostal: '75001',
        codeInsee: '75101',
      }),
    }),
  },
}

export const FicheMinimale: Story = {
  name: 'Fiche minimale, sans téléphone',
  args: {
    view: presentBeneficiaireAModifier({
      id: BeneficiaireId('f4dbca97-6fe8-4be1-97be-bdf5e66b9ea8'),
      mediateurId: MediateurId('303381cc-3da7-433d-a553-1a5f76465989'),
      prenom: Prenom('Jeanne'),
      nom: Nom('Minimale'),
      email: null,
      anneeNaissance: null,
      notes: null,
      genre: Genre('NonCommunique'),
      trancheAge: TrancheAge('NonCommunique'),
      adresse: null,
      telephone: null,
      pasDeTelephone: true,
      statutSocial: StatutSocial('NonCommunique'),
      communeResidence: null,
    }),
  },
}
