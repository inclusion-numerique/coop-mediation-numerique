import type { Meta, StoryObj } from '@storybook/react'
import { ApercuDuCourriel, courrielEnHtml } from '@/libraries/emails/apercu'
import { departDUnMembre } from './depart-d-un-membre.email'

const meta: Meta = {
  title: 'Courriels/Équipe/Départ d’un membre',
  render: (_, { loaded }) => <ApercuDuCourriel html={loaded['html']} />,
}

export default meta

type Story = StoryObj

export const Depart: Story = {
  name: 'Départ d’un membre',
  loaders: [
    courrielEnHtml(() =>
      departDUnMembre.mjml({
        mediateur: 'Camille Exemple',
        le: new Date('2026-06-15T10:00:00.000Z'),
      }),
    ),
  ],
}
