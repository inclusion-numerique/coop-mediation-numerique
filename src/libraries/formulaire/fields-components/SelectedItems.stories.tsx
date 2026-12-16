import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
import { useAppForm } from '@/libraries/formulaire/hooks'
import { SelectedItems } from './SelectedItems'

const Demonstration = ({
  valeur,
  enAttente = false,
}: {
  valeur: string[]
  enAttente?: boolean
}) => {
  const form = useAppForm({ defaultValues: { champ: valeur } })

  return (
    <form.AppForm>
      <form.AppField name="champ">
        {(field) => (
          <field.SelectedItems<string>
            itemToKey={(item) => item}
            itemToString={(item) => item}
          />
        )}
      </form.AppField>
    </form.AppForm>
  )
}

const meta: Meta<typeof SelectedItems<string>> = {
  title: 'Librairies/formulaire/SelectedItems',
  component: SelectedItems<string>,
}

export default meta

type Story = StoryObj<typeof SelectedItems<string>>

export const Nominal: Story = {
  name: 'Plusieurs éléments retirables',
  render: () => (
    <Demonstration valeur={['Aide aux démarches', 'Sécurité numérique']} />
  ),
}

export const Retrait: Story = {
  name: 'Cliquer sur un élément le retire et laisse le focus sur le suivant',
  tags: ['interaction'],
  render: () => (
    <Demonstration valeur={['Aide aux démarches', 'Sécurité numérique']} />
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      await canvas.findByRole('button', { name: /Aide aux démarches/ }),
    )

    await expect(
      canvas.queryByRole('button', { name: /Aide aux démarches/ }),
    ).not.toBeInTheDocument()
    await expect(
      canvas.getByRole('button', { name: 'Retirer Sécurité numérique' }),
    ).toHaveFocus()
  },
}
