import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
import {
  BoutonDInformation,
  InformationDepliable,
  TexteDInformation,
} from './InformationDepliable'

const Exemple = ({ icone }: { icone?: 'information' | 'question' }) => (
  <InformationDepliable>
    <div className="fr-flex fr-align-items-center">
      <h3 className="fr-text--md fr-mb-0">Matériel utilisé</h3>
      <BoutonDInformation
        libelle="Plus d’information à propos du matériel utilisé"
        {...(icone === undefined ? {} : { icone })}
      />
    </div>
    <TexteDInformation>
      Plusieurs matériels ont pu être utilisés lors d’un même accompagnement.
    </TexteDInformation>
    <p className="fr-mb-0">Contenu qui suit</p>
  </InformationDepliable>
)

const meta: Meta<typeof Exemple> = {
  title: 'Librairies/ui/Composants/InformationDepliable',
  component: Exemple,
}

export default meta

type Story = StoryObj<typeof Exemple>

export const Fermee: Story = { name: 'Fermée' }

export const Question: Story = {
  name: 'Avec un point d’interrogation',
  args: { icone: 'question' },
}

export const Ouverte: Story = {
  name: 'Ouverte',
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button'))
    await expect(canvas.getByText(/^Plusieurs matériels/)).toBeVisible()
  },
}

export const EtatAnnonce: Story = {
  name: 'Le bouton annonce s’il est déplié',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button'))
    await expect(
      canvas.getByRole('button', {
        name: 'Plus d’information à propos du matériel utilisé',
        expanded: true,
      }),
    ).toBeVisible()
  },
}

export const TexteDesigne: Story = {
  name: 'Le bouton désigne le texte qu’il déplie',
  tags: ['interaction'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button')).toHaveAttribute(
      'aria-controls',
      canvas.getByText(/^Plusieurs matériels/).id,
    )
  },
}

export const Entree: Story = {
  name: 'Entrée déplie le texte',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByText(/^Plusieurs matériels/)).toBeVisible()
  },
}

export const Espace: Story = {
  name: 'Espace referme le texte déplié',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    await expect(canvas.getByText(/^Plusieurs matériels/)).not.toBeVisible()
  },
}

export const SansRecouvrir: Story = {
  name: 'Le texte pousse le contenu qui suit au lieu de le recouvrir',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button'))
    const basDuTexte = canvas
      .getByText(/^Plusieurs matériels/)
      .getBoundingClientRect().bottom
    await expect(
      canvas.getByText('Contenu qui suit').getBoundingClientRect().top,
    ).toBeGreaterThanOrEqual(basDuTexte)
  },
}
