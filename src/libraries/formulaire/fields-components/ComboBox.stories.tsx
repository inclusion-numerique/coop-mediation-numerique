import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import { useAppForm } from '@/libraries/formulaire/hooks'
import { Options } from '@/libraries/ui/primitives'
import { ComboBox } from './ComboBox'

type Commune = { nom: string }

const communes: Commune[] = [{ nom: 'Exempleville' }, { nom: 'Modèle-sur-Mer' }]

const Demonstration = ({
  valeur,
  erreur,
  enAttente = false,
}: {
  valeur: Commune | null
  erreur?: string
  enAttente?: boolean
}) => {
  const form = useAppForm({ defaultValues: { champ: valeur } })

  return (
    <form.AppForm>
      <form.AppField
        name="champ"
        defaultMeta={{ isTouched: true }}
        validators={{
          onMount: () =>
            erreur === undefined ? undefined : { message: erreur },
        }}
      >
        {(field) => (
          <field.ComboBox<Commune, object>
            isPending={enAttente}
            defaultItems={communes}
            itemToString={(commune) => commune?.nom ?? ''}
            itemToKey={({ nom }) => nom}
            loadSuggestions={async () => ({ items: communes })}
          >
            {({
              getLabelProps,
              getInputProps,
              getToggleButtonProps: _,
              ...options
            }) => (
              <div style={{ minHeight: 260 }}>
                <field.Input
                  isConnected={false}
                  isPending={enAttente}
                  label="Commune"
                  nativeLabelProps={getLabelProps()}
                  nativeInputProps={getInputProps()}
                />
                <Options
                  {...options}
                  itemToKey={({ nom }) => nom}
                  renderItem={({ item }) => item.nom}
                />
              </div>
            )}
          </field.ComboBox>
        )}
      </form.AppField>
    </form.AppForm>
  )
}

const meta: Meta<typeof ComboBox<Commune, object>> = {
  title: 'Librairies/formulaire/ComboBox',
  component: ComboBox<Commune, object>,
}

export default meta

type Story = StoryObj<typeof ComboBox<Commune, object>>

export const Vide: Story = {
  name: 'Vide',
  render: () => <Demonstration valeur={null} />,
}

export const Rempli: Story = {
  name: 'Rempli',
  render: () => <Demonstration valeur={communes[0] ?? null} />,
}

export const EnErreur: Story = {
  name: 'En erreur',
  render: () => (
    <Demonstration valeur={null} erreur="Veuillez choisir une commune" />
  ),
}

export const Ouverte: Story = {
  name: 'Liste ouverte',
  render: () => <Demonstration valeur={null} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('combobox'))
    await userEvent.keyboard('{ArrowDown}')
    await expect(
      await canvas.findByRole('option', { name: 'Exempleville' }),
    ).toBeVisible()
  },
}

export const Choix: Story = {
  name: 'L’option choisie remplit le champ et referme la liste',
  tags: ['interaction'],
  render: () => <Demonstration valeur={null} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('combobox'))
    await userEvent.click(
      await canvas.findByRole('option', { name: 'Modèle-sur-Mer' }),
    )

    await expect(await canvas.findByRole('combobox')).toHaveValue(
      'Modèle-sur-Mer',
    )
    await expect(canvas.queryByRole('option')).not.toBeInTheDocument()
  },
}

export const ChoixAuClavier: Story = {
  name: 'L’option se choisit au clavier',
  tags: ['interaction'],
  render: () => <Demonstration valeur={null} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('combobox'))
    await canvas.findByRole('option', { name: 'Exempleville' })
    await userEvent.keyboard('{ArrowDown}{Enter}')

    await waitFor(() =>
      expect(canvas.getByRole('combobox')).toHaveValue('Exempleville'),
    )
  },
}

export const Remplacement: Story = {
  name: 'Taper dans un champ rempli remplace sa valeur',
  tags: ['interaction'],
  render: () => <Demonstration valeur={communes[0] ?? null} />,
  play: async ({ canvas, userEvent }) => {
    const champ = await canvas.findByRole('combobox')
    await userEvent.click(champ)
    await userEvent.keyboard('Mod')

    await waitFor(() => expect(champ).toHaveValue('Mod'))
    await expect(champ).toHaveFocus()
  },
}
