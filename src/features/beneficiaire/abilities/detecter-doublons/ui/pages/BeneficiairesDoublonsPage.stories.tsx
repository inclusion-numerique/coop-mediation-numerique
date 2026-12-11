import type { Meta, StoryObj } from '@storybook/react'
import { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import { Email } from '@/features/beneficiaire/domain/email'
import { Nom } from '@/features/beneficiaire/domain/nom'
import { Prenom } from '@/features/beneficiaire/domain/prenom'
import { provide } from '@/libraries/nextjs/injection'
import { Telephone } from '@/libraries/telephone'
import { FUSIONNER_DES_BENEFICIAIRES_KEY } from '../../action/fusionner-des-beneficiaires.key'
import {
  type BeneficiaireDoublon,
  IdentifiantDeDoublon,
} from '../../domain/beneficiaire-doublon'
import BeneficiairesDoublonsPage from './BeneficiairesDoublonsPage'

const doublons: BeneficiaireDoublon[] = [
  {
    id: IdentifiantDeDoublon('doublon-1'),
    a: {
      id: BeneficiaireId('00000000-0000-4000-8000-000000000001'),
      nom: Nom('Exemple'),
      prenom: Prenom('Camille'),
      telephone: Telephone('+33123456789'),
      email: Email('camille.exemple@example.com'),
      creation: new Date('2026-01-12T10:00:00.000Z'),
    },
    b: {
      id: BeneficiaireId('00000000-0000-4000-8000-000000000002'),
      nom: Nom('Exemple'),
      prenom: Prenom('Camille'),
      telephone: null,
      email: null,
      creation: new Date('2026-03-02T10:00:00.000Z'),
    },
  },
  {
    id: IdentifiantDeDoublon('doublon-2'),
    a: {
      id: BeneficiaireId('00000000-0000-4000-8000-000000000003'),
      nom: Nom('Fictif'),
      prenom: Prenom('Dominique'),
      telephone: null,
      email: Email('dominique.fictif@example.com'),
      creation: new Date('2026-02-12T10:00:00.000Z'),
    },
    b: {
      id: BeneficiaireId('00000000-0000-4000-8000-000000000004'),
      nom: Nom('Fictive'),
      prenom: Prenom('Dominique'),
      telephone: null,
      email: Email('dominique.fictif@example.com'),
      creation: new Date('2026-04-02T10:00:00.000Z'),
    },
  },
]

const meta: Meta<typeof BeneficiairesDoublonsPage> = {
  title: 'Pages/Bénéficiaire/Gérer les doublons',
  component: BeneficiairesDoublonsPage,
  decorators: [
    (Story) => {
      provide(FUSIONNER_DES_BENEFICIAIRES_KEY, async () => ({
        success: true as const,
        data: undefined,
      }))
      return Story()
    },
  ],
}

export default meta

type Story = StoryObj<typeof BeneficiairesDoublonsPage>

export const AvecDoublons: Story = {
  name: 'Avec doublons',
  args: { data: { count: doublons.length, duplicates: doublons } },
}

export const SansDoublon: Story = {
  name: 'Sans doublon',
  args: { data: { count: 0, duplicates: [] } },
}
