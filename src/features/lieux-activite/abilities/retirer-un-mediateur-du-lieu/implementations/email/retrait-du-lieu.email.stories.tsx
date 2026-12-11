import type { Meta, StoryObj } from '@storybook/react'
import { ApercuDuCourriel, courrielEnHtml } from '@/libraries/emails/apercu'
import { retraitDuLieu } from './retrait-du-lieu.email'

const meta: Meta = {
  title: 'Courriels/Lieux d’activité/Retrait d’un lieu',
  render: (_, { loaded }) => <ApercuDuCourriel html={loaded['html']} />,
}

export default meta

type Story = StoryObj

export const AvecPrenom: Story = {
  name: 'Médiateur avec prénom',
  loaders: [
    courrielEnHtml(() =>
      retraitDuLieu.mjml({
        mediateurFirstname: 'Camille',
        structureNom: 'Médiathèque Exemple',
        removedByName: 'Dominique Essai',
      }),
    ),
  ],
}

export const SansPrenom: Story = {
  name: 'Médiateur sans prénom',
  loaders: [
    courrielEnHtml(() =>
      retraitDuLieu.mjml({
        mediateurFirstname: null,
        structureNom: 'Médiathèque Exemple',
        removedByName: 'Dominique Essai',
      }),
    ),
  ],
}
