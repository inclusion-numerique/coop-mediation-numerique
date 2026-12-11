import type { Meta, StoryObj } from '@storybook/react'
import { EtapesDeLInscriptionLayout } from '@/features/inscription/ui/layouts/EtapesDeLInscriptionLayout'
import { donneesDeVerifierInformations } from '../presenters/verifier-informations.presenter'
import VerifierInformationsPage from './VerifierInformationsPage'

const carteEmployeuse = (
  <div className="fr-width-full fr-border-radius--8 fr-border fr-p-6v">
    <p className="fr-h6 fr-mb-0">Association Numérique Exemple</p>
    <p className="fr-text--sm fr-mb-0">12 rue de la Paix, 51100 Reims</p>
  </div>
)

const meta: Meta<typeof VerifierInformationsPage> = {
  title: 'Pages/Inscription/Vérifier ses informations',
  component: VerifierInformationsPage,
  decorators: [
    (Story) => (
      <EtapesDeLInscriptionLayout>{Story()}</EtapesDeLInscriptionLayout>
    ),
  ],
}

export default meta

type Story = StoryObj<typeof VerifierInformationsPage>

export const AvecEmployeuse: Story = {
  name: 'Avec structure employeuse',
  args: {
    data: donneesDeVerifierInformations({
      profilInscription: 'Mediateur',
      isConseillerNumerique: false,
      name: 'Camille Martin',
      email: 'camille.martin@example.org',
      emplois: [
        {
          structure: {
            nom: 'Association Numérique Exemple',
            codeInsee: '51454',
          },
        },
      ],
    }),
    carteEmployeuse,
    modificationEmployeuse: (
      <p className="fr-text--sm fr-mt-4v fr-mb-0">
        Cette structure vient de votre compte ProConnect.
      </p>
    ),
  },
}

export const SansEmployeuse: Story = {
  name: 'Sans nom ni structure employeuse',
  args: {
    data: donneesDeVerifierInformations({
      profilInscription: 'Coordinateur',
      isConseillerNumerique: false,
      name: null,
      email: 'camille.martin@example.org',
      emplois: [],
    }),
    carteEmployeuse: null,
    modificationEmployeuse: null,
  },
}
