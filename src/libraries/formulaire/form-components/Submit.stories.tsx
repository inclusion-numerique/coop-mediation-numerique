import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import { handleSubmit, useAppForm } from '../hooks'
import { Submit } from './Submit'

const meta: Meta<typeof Submit> = {
  title: 'Librairies/formulaire/Submit',
  component: Submit,
  args: { isPending: false, children: 'Enregistrer' },
}

export default meta

type Story = StoryObj<typeof Submit>

export const Nominal: Story = { name: 'Nominal' }

export const EnAttente: Story = {
  name: 'Envoi en cours',
  args: { isPending: true },
}

export const AvecIcone: Story = {
  name: 'Avec une icône',
  args: { iconId: 'fr-icon-check-line' },
}

const EnvoiRefuse = () => {
  const form = useAppForm({
    defaultValues: { nom: 'Atelier' },
    onSubmit: () => new Promise((resolve) => setTimeout(resolve, 50)),
  })

  return (
    <form.AppForm>
      <form onSubmit={handleSubmit(form)}>
        <form.Subscribe
          selector={({ isSubmitting, submissionAttempts }) => ({
            isSubmitting,
            submissionAttempts,
          })}
        >
          {({ isSubmitting, submissionAttempts }) => (
            <>
              <form.AppField name="nom">
                {(field) => (
                  <field.Input isPending={isSubmitting} label="Nom" />
                )}
              </form.AppField>
              <form.Submit isPending={isSubmitting}>Enregistrer</form.Submit>
              <p>
                {isSubmitting ? 'En cours' : `Envois : ${submissionAttempts}`}
              </p>
            </>
          )}
        </form.Subscribe>
      </form>
    </form.AppForm>
  )
}

export const EnvoiDepuisUnChamp: Story = {
  name: 'Envoyer avec Entrée depuis un champ y ramène le focus',
  tags: ['interaction'],
  render: () => <EnvoiRefuse />,
  play: async ({ canvas, userEvent }) => {
    const champ = await canvas.findByRole('textbox', { name: 'Nom' })
    await userEvent.type(champ, '{Enter}')
    await canvas.findByText('Envois : 1')

    await waitFor(() => expect(champ).toHaveFocus())
  },
}
