import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
import { useAppForm } from '@/libraries/formulaire/hooks'
import { SittingAtATableIcon, TeacherIcon } from '@/libraries/pictograms/user'
import { RadioButtons } from './RadioButtons'

const options = {
  tuiles: [
    {
      label: 'Accompagné',
      value: 'accompagne',
      extra: { illustration: TeacherIcon, hintText: 'Avec un médiateur' },
    },
    {
      label: 'Autonome',
      value: 'autonome',
      extra: { illustration: SittingAtATableIcon },
    },
  ],
  etoiles: [
    {
      label: 'Accompagné',
      value: 'accompagne',
      extra: { stars: 1, maxStars: 3 },
    },
    { label: 'Autonome', value: 'autonome', extra: { stars: 3, maxStars: 3 } },
  ],
  simples: [
    { label: 'Accompagné', value: 'accompagne' },
    { label: 'Autonome', value: 'autonome' },
  ],
}

const Demonstration = ({
  valeur,
  erreur,
  enAttente = false,
  presentation = 'tuiles',
}: {
  valeur: string
  erreur?: string
  enAttente?: boolean
  presentation?: 'tuiles' | 'simples' | 'etoiles'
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
          <field.RadioButtons
            isPending={enAttente}
            isTiled={presentation !== 'simples'}
            legend="Niveau d’autonomie"
            options={options[presentation]}
          />
        )}
      </form.AppField>
    </form.AppForm>
  )
}

const meta: Meta<typeof RadioButtons> = {
  title: 'Librairies/formulaire/RadioButtons',
  component: RadioButtons,
}

export default meta

type Story = StoryObj<typeof RadioButtons>

export const EnTuiles: Story = {
  name: 'En tuiles',
  render: () => <Demonstration valeur="accompagne" />,
}

export const AvecEtoiles: Story = {
  name: 'Avec des étoiles',
  render: () => <Demonstration valeur="accompagne" presentation="etoiles" />,
}

export const Simples: Story = {
  name: 'Boutons simples',
  render: () => <Demonstration valeur="accompagne" presentation="simples" />,
}

export const EnErreur: Story = {
  name: 'En erreur',
  render: () => <Demonstration valeur="" erreur="Veuillez choisir un niveau" />,
}

export const Deselection: Story = {
  name: 'Un second clic sur le choix le retire',
  tags: ['interaction'],
  render: () => <Demonstration valeur="" />,
  play: async ({ canvas, userEvent }) => {
    const choix = await canvas.findByRole('radio', { name: /Autonome/ })
    await userEvent.click(choix)
    await expect(choix).toBeChecked()
    await userEvent.click(choix)

    await expect(choix).not.toBeChecked()
  },
}

export const DeselectionDeLaValeurDeDepart: Story = {
  name: 'Un second clic retire aussi un choix déjà enregistré',
  tags: ['interaction'],
  render: () => <Demonstration valeur="autonome" />,
  play: async ({ canvas, userEvent }) => {
    const choix = await canvas.findByRole('radio', { name: /Autonome/ })
    await userEvent.click(choix)

    await expect(choix).not.toBeChecked()
  },
}

export const DeselectionDUnAutreChoix: Story = {
  name: 'Retirer un nouveau choix ne rétablit pas l’ancien',
  tags: ['interaction'],
  render: () => <Demonstration valeur="autonome" />,
  play: async ({ canvas, userEvent }) => {
    const autreChoix = await canvas.findByRole('radio', { name: /Accompagné/ })
    await userEvent.click(autreChoix)
    await userEvent.click(autreChoix)

    await expect(
      canvas.getByRole('radio', { name: /Autonome/ }),
    ).not.toBeChecked()
  },
}
