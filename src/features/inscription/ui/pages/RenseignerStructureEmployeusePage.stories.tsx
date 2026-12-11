import type { Meta, StoryObj } from '@storybook/react'
import { EtapesDeLInscriptionLayout } from '@/features/inscription/ui/layouts/EtapesDeLInscriptionLayout'
import RenseignerStructureEmployeusePage from './RenseignerStructureEmployeusePage'

const meta: Meta<typeof RenseignerStructureEmployeusePage> = {
  title: 'Pages/Inscription/Renseigner sa structure employeuse',
  component: RenseignerStructureEmployeusePage,
  decorators: [
    (Story) => (
      <EtapesDeLInscriptionLayout>{Story()}</EtapesDeLInscriptionLayout>
    ),
  ],
}

export default meta

type Story = StoryObj<typeof RenseignerStructureEmployeusePage>

export const Nominal: Story = {
  name: 'Structure à renseigner',
  args: {
    renseignement: (
      <p className="fr-mb-0">
        Aucune structure n’est rattachée à votre compte ProConnect.
      </p>
    ),
  },
}
