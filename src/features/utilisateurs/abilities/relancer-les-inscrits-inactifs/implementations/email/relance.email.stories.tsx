import type { Meta, StoryObj } from '@storybook/react'
import { ApercuDuCourriel, courrielEnHtml } from '@/libraries/emails/apercu'
import { relance } from './relance.email'

const meta: Meta = {
  title: 'Courriels/Inscrits inactifs/Relance',
  render: (_, { loaded }) => <ApercuDuCourriel html={loaded['html']} />,
}

export default meta

type Story = StoryObj

export const MediateurUnMois: Story = {
  name: 'Médiateur, après un mois',
  loaders: [
    courrielEnHtml(() =>
      relance.mjml({
        firstname: 'Camille',
        totalUsers: 4321,
        matomoCampaignId: 'relance-inactifs',
        monthsCount: 1,
        isMediateur: true,
        isCoordinateur: false,
      }),
    ),
  ],
}

export const CoordinateurUnMois: Story = {
  name: 'Coordinateur, après un mois',
  loaders: [
    courrielEnHtml(() =>
      relance.mjml({
        firstname: 'Camille',
        totalUsers: 4321,
        matomoCampaignId: 'relance-inactifs',
        monthsCount: 1,
        isMediateur: false,
        isCoordinateur: true,
      }),
    ),
  ],
}

export const MediateurDeuxMois: Story = {
  name: 'Médiateur, après deux mois',
  loaders: [
    courrielEnHtml(() =>
      relance.mjml({
        firstname: 'Camille',
        totalUsers: 4321,
        matomoCampaignId: 'relance-inactifs',
        monthsCount: 2,
        isMediateur: true,
        isCoordinateur: false,
      }),
    ),
  ],
}
