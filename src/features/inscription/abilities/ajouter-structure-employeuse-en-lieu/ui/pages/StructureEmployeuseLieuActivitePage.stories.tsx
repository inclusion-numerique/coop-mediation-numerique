import type { Meta, StoryObj } from '@storybook/react'
import { EtapesDeLInscriptionLayout } from '@/features/inscription/ui/layouts/EtapesDeLInscriptionLayout'
import { provide } from '@/libraries/nextjs/injection'
import { AJOUTER_STRUCTURE_EMPLOYEUSE_EN_LIEU_ACTION_KEY } from '../../action/ajouter-structure-employeuse-en-lieu.key'
import StructureEmployeuseLieuActivitePage from './StructureEmployeuseLieuActivitePage'

const carteEmployeuse = (
  <div className="fr-width-full fr-border-radius--8 fr-border fr-p-6v">
    <p className="fr-h6 fr-mb-0">Association Numérique Exemple</p>
    <p className="fr-text--sm fr-mb-0">12 rue de la Paix, 51100 Reims</p>
  </div>
)

const meta: Meta<typeof StructureEmployeuseLieuActivitePage> = {
  title: 'Pages/Inscription/Structure employeuse comme lieu d’activité',
  component: StructureEmployeuseLieuActivitePage,
  decorators: [
    (Story) => {
      provide(AJOUTER_STRUCTURE_EMPLOYEUSE_EN_LIEU_ACTION_KEY, async () => ({
        success: true as const,
        data: undefined,
      }))
      return <EtapesDeLInscriptionLayout>{Story()}</EtapesDeLInscriptionLayout>
    },
  ],
}

export default meta

type Story = StoryObj<typeof StructureEmployeuseLieuActivitePage>

export const Nominal: Story = {
  name: 'Question posée',
  args: { carteEmployeuse },
}
