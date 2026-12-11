import type { Meta, StoryObj } from '@storybook/react'
import { SE_DECONNECTER_KEY } from '@/features/employeuse/action/se-deconnecter.key'
import StructureAdministrativeCard from '@/features/employeuse/ui/slots/StructureAdministrativeCard.slot'
import { StructureARenseignerDansProConnect } from '@/features/employeuse/ui/slots/StructureARenseignerDansProConnect.slot'
import { provide } from '@/libraries/nextjs/injection'
import { MaStructureEmployeusePage } from './MaStructureEmployeusePage'

const meta: Meta<typeof MaStructureEmployeusePage> = {
  title: 'Pages/Employeuse/Ma structure employeuse',
  component: MaStructureEmployeusePage,
  decorators: [
    (Story) => {
      provide(SE_DECONNECTER_KEY, async () => undefined)
      return Story()
    },
  ],
}

export default meta

type Story = StoryObj<typeof MaStructureEmployeusePage>

export const AvecStructure: Story = {
  name: 'Avec une structure',
  args: {
    structure: (
      <StructureAdministrativeCard
        structure={{
          nom: 'Association Numérique Exemple',
          adresse: '12 rue de la Paix',
          codePostal: '51100',
          commune: 'Reims',
          siret: '00000000000001',
        }}
      />
    ),
    modification: (
      <p className="fr-mt-4v">
        Pour changer de structure, modifiez votre organisation dans ProConnect.
      </p>
    ),
    renseignement: null,
  },
}

export const SansStructure: Story = {
  name: 'Sans structure',
  args: {
    structure: null,
    modification: null,
    renseignement: (
      <StructureARenseignerDansProConnect gestionDesOrganisations="https://identite.example.org/users/start-sign-in" />
    ),
  },
}
