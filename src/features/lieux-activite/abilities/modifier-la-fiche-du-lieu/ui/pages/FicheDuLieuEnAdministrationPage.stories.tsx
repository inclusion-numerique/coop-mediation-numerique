import type { Meta, StoryObj } from '@storybook/react'
import { LieuId } from '@/features/lieux-activite/domain/identifiants/lieu-id'
import { FicheDuLieuEnAdministrationPage } from './FicheDuLieuEnAdministrationPage'
import ficheDuLieu, { Complete } from './FicheDuLieuPage.stories'

const meta: Meta<typeof FicheDuLieuEnAdministrationPage> = {
  title: 'Pages/Lieux d’activité/Fiche du lieu en administration',
  component: FicheDuLieuEnAdministrationPage,
}

export default meta

type Story = StoryObj<typeof FicheDuLieuEnAdministrationPage>

export const Nominal: Story = {
  name: 'Complète et publiée',
  args: {
    ...ficheDuLieu.args,
    ...Complete.args,
    lieuId: LieuId('00000000-0000-0000-0000-000000000001'),
    mediateurs: (
      <p className="fr-border fr-border-radius--8 fr-p-8v fr-mb-0">
        Médiateurs du lieu
      </p>
    ),
  },
}
