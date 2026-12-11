import type { Meta, StoryObj } from '@storybook/react'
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
