import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import { Options } from '../Options'
import { ComboBox } from './ComboBox'

type Commune = { nom: string }

const communes: Commune[] = [
  { nom: 'Lyon' },
  { nom: 'Marseille' },
  { nom: 'Paris' },
]

const meta: Meta<typeof ComboBox<Commune, object>> = {
  title: 'Librairies/ui/Primitives/ComboBox',
  component: ComboBox<Commune, object>,
  args: {
    defaultItems: communes,
    itemToString: (commune) => commune?.nom ?? '',
    loadSuggestions: async (recherche) => ({
      items: communes.filter(({ nom }) =>
        nom.toLowerCase().includes(recherche.toLowerCase()),
      ),
    }),
    children: ({
      getLabelProps,
      getInputProps,
      getToggleButtonProps,
      ...options
    }) => (
      <div
        className="fr-input-group fr-position-relative"
        style={{ minHeight: 260 }}
      >
        <label
          className="fr-label"
          {...getLabelProps()}
          htmlFor={getLabelProps().htmlFor}
        >
          Commune
        </label>
        <div className="fr-input-wrap fr-flex">
          <input className="fr-input" {...getInputProps()} />
          <button
            type="button"
            className="fr-btn fr-btn--tertiary fr-icon-arrow-down-s-line"
            aria-label="Afficher les communes"
            {...getToggleButtonProps()}
          />
        </div>
        <Options
          {...options}
          itemToKey={({ nom }) => nom}
          renderItem={({ item }) => item.nom}
        />
      </div>
    ),
  },
}

export default meta

type Story = StoryObj<typeof ComboBox<Commune, object>>

export const Fermee: Story = { name: 'Liste fermée' }

export const Ouverte: Story = {
  name: 'Liste ouverte',
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Afficher les communes' }),
    )
    await expect(canvas.getByRole('option', { name: 'Lyon' })).toBeVisible()
  },
}

export const Recherche: Story = {
  name: 'Suggestions pendant la saisie',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('combobox'), 'mar')
    await waitFor(() => expect(canvas.getAllByRole('option')).toHaveLength(1))
  },
}

export const ValeurInitiale: Story = {
  name: 'Valeur initiale',
  args: { defaultValue: { nom: 'Paris' } },
}
