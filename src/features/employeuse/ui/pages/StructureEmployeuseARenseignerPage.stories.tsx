import type { Meta, StoryObj } from '@storybook/react'
import { SE_DECONNECTER_KEY } from '@/features/employeuse/action/se-deconnecter.key'
import { StructureARenseignerDansProConnect } from '@/features/employeuse/ui/slots/StructureARenseignerDansProConnect.slot'
import { provide } from '@/libraries/nextjs/injection'
import StructureEmployeuseARenseignerPage from './StructureEmployeuseARenseignerPage'

const meta: Meta<typeof StructureEmployeuseARenseignerPage> = {
  title: 'Pages/Employeuse/Structure employeuse à renseigner',
  component: StructureEmployeuseARenseignerPage,
  decorators: [
    (Story) => {
      provide(SE_DECONNECTER_KEY, async () => undefined)
      return Story()
    },
  ],
}

export default meta

type Story = StoryObj<typeof StructureEmployeuseARenseignerPage>

export const Nominal: Story = {
  name: 'Avant d’enregistrer une activité',
  args: {
    motif: 'Enregistrer une activité',
    renseignement: (
      <StructureARenseignerDansProConnect gestionDesOrganisations="https://identite.example.org/users/start-sign-in" />
    ),
  },
}
