import type { Meta, StoryObj } from '@storybook/react'
import { useStore } from '@tanstack/react-form'
import { expect } from 'storybook/test'
import { useAppForm } from '@/libraries/formulaire/hooks'
import { Input } from './Input'

const Demonstration = ({
  valeur,
  erreur,
  enAttente = false,
  saisie = 'ligne',
}: {
  valeur: string
  erreur?: string
  enAttente?: boolean
  saisie?: 'ligne' | 'texte'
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
          <field.Input
            isPending={enAttente}
            label="Prénom"
            hintText="Tel qu’il figure sur la carte d’identité"
            textArea={saisie === 'texte'}
          />
        )}
      </form.AppField>
    </form.AppForm>
  )
}

const meta: Meta<typeof Input> = {
  title: 'Librairies/formulaire/Input',
  component: Input,
}

export default meta

type Story = StoryObj<typeof Input>

export const Vide: Story = {
  name: 'Vide',
  render: () => <Demonstration valeur="" />,
}

export const Rempli: Story = {
  name: 'Rempli',
  render: () => <Demonstration valeur="Camille" />,
}

export const EnErreur: Story = {
  name: 'En erreur',
  render: () => (
    <Demonstration valeur="" erreur="Veuillez renseigner un prénom" />
  ),
}

export const SurPlusieursLignes: Story = {
  name: 'Sur plusieurs lignes',
  render: () => <Demonstration valeur="Camille" saisie="texte" />,
}

const depart: { nombre: number | undefined } = { nombre: 3 }

const SaisieDUnNombre = () => {
  const form = useAppForm({ defaultValues: depart })
  const nombre = useStore(form.store, (state) => state.values.nombre)

  return (
    <form.AppForm>
      <form.AppField name="nombre">
        {(field) => (
          <field.Input
            isPending={false}
            label="Nombre"
            nativeInputProps={{ type: 'number' }}
          />
        )}
      </form.AppField>
      <output aria-label="Type saisi">{typeof nombre}</output>
    </form.AppForm>
  )
}

export const NombreSaisi: Story = {
  name: 'Un champ numérique donne un nombre',
  tags: ['interaction'],
  render: () => <SaisieDUnNombre />,
  play: async ({ canvas, userEvent }) => {
    const champ = await canvas.findByRole('spinbutton')
    await userEvent.clear(champ)
    await userEvent.type(champ, '12')

    await expect(canvas.getByLabelText('Type saisi')).toHaveTextContent(
      'number',
    )
  },
}

export const NombreVide: Story = {
  name: 'Un champ numérique vidé n’a plus de valeur',
  tags: ['interaction'],
  render: () => <SaisieDUnNombre />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.clear(await canvas.findByRole('spinbutton'))

    await expect(canvas.getByLabelText('Type saisi')).toHaveTextContent(
      'undefined',
    )
  },
}
