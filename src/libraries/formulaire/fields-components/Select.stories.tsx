import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
import { useAppForm } from '@/libraries/formulaire/hooks'
import { Select } from './Select'

const options = [
  { value: '', label: 'Sélectionnez une option' },
  { value: 'mediateur', label: 'Médiateur numérique' },
  { value: 'coordinateur', label: 'Coordinateur' },
  {
    value: 'animation',
    label:
      'Réunion de coordination (coordinateurs, médiateurs et conseillers numériques)',
  },
]

const Demonstration = ({
  valeur,
  erreur,
  enAttente = false,
}: {
  valeur: string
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
          <field.Select
            isPending={enAttente}
            label="Votre rôle"
            options={options}
          />
        )}
      </form.AppField>
    </form.AppForm>
  )
}

const meta: Meta<typeof Select> = {
  title: 'Librairies/formulaire/Select',
  component: Select,
}

export default meta

type Story = StoryObj<typeof Select>

export const Vide: Story = {
  name: 'Vide',
  render: () => <Demonstration valeur="" />,
}

export const ChoixLongSurMobile: Story = {
  name: 'Sur mobile, un choix long se lit en entier sous la liste',
  tags: ['interaction'],
  globals: { viewport: { value: 'mobile1' } },
  render: () => <Demonstration valeur="animation" />,
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByText(/^Réunion de coordination/, { selector: 'p' }),
    ).toBeVisible()
  },
}

export const Rempli: Story = {
  name: 'Rempli',
  render: () => <Demonstration valeur="coordinateur" />,
}

export const EnErreur: Story = {
  name: 'En erreur',
  render: () => <Demonstration valeur="" erreur="Veuillez choisir un rôle" />,
}

export const Desactive: Story = {
  name: 'Désactivé',
  render: () => <Demonstration valeur="mediateur" enAttente />,
}

export const Choix: Story = {
  name: 'L’option choisie devient la valeur du champ',
  tags: ['interaction'],
  render: () => <Demonstration valeur="" />,
  play: async ({ canvas, userEvent }) => {
    const champ = await canvas.findByRole('combobox', { name: 'Votre rôle' })
    await userEvent.selectOptions(champ, 'Coordinateur')

    await expect(champ).toHaveDisplayValue('Coordinateur')
  },
}

export const ErreurSignalee: Story = {
  name: 'Une erreur marque le champ comme invalide',
  tags: ['interaction'],
  render: () => <Demonstration valeur="" erreur="Veuillez choisir un rôle" />,
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole('combobox', { name: 'Votre rôle' }),
    ).toBeInvalid()
  },
}
