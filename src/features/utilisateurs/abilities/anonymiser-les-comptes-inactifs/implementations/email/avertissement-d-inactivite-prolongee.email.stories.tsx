import type { Meta, StoryObj } from '@storybook/react'
import { ApercuDuCourriel, courrielEnHtml } from '@/libraries/emails/apercu'
import { inactiviteProlongeeAvertissementEmail } from './avertissement-d-inactivite-prolongee.email'

const meta: Meta = {
  title: 'Courriels/Comptes/Avertissement d’inactivité prolongée',
  render: (_, { loaded }) => <ApercuDuCourriel html={loaded['html']} />,
}

export default meta

type Story = StoryObj

export const Avertissement: Story = {
  name: 'Avertissement avant anonymisation',
  loaders: [
    courrielEnHtml(() =>
      inactiviteProlongeeAvertissementEmail.mjml({
        firstname: 'Camille',
        dateDeSuppression: '15 juillet 2026',
      }),
    ),
  ],
}
