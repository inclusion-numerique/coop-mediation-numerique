import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
import { Input } from './Input'

const meta: Meta<typeof Input> = {
  title: 'Librairies/ui/Primitives/Input',
  component: Input,
  args: { label: 'Adresse e-mail' },
}

export default meta

type Story = StoryObj<typeof Input>

export const Nominal: Story = {
  name: 'Champ avec aide',
  args: {
    hintText: 'Format attendu : nom@exemple.fr',
    nativeInputProps: { defaultValue: 'camille.dupont@exemple.fr' },
  },
}

export const Erreur: Story = {
  name: 'En erreur',
  args: {
    state: 'error',
    stateRelatedMessage: 'Veuillez renseigner une adresse e-mail valide',
    nativeInputProps: { defaultValue: 'camille' },
  },
}

export const AvecComplements: Story = {
  name: 'Grand champ avec icône et bouton',
  args: {
    label: 'Rechercher',
    size: 'large',
    iconId: 'fr-icon-search-line',
    action: (
      <button type="button" className="fr-btn">
        Rechercher
      </button>
    ),
  },
}

export const ZoneDeTexte: Story = {
  name: 'Zone de texte désactivée',
  args: {
    label: 'Notes',
    textArea: true,
    disabled: true,
    nativeTextAreaProps: { defaultValue: 'Notes non modifiables', rows: 4 },
  },
}

export const ErreurSignalee: Story = {
  name: 'Une erreur marque le champ comme invalide',
  tags: ['interaction'],
  args: Erreur.args ?? {},
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('textbox', { name: 'Adresse e-mail' }),
    ).toBeInvalid()
  },
}
