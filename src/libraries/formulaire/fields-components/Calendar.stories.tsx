import type { Meta, StoryObj } from '@storybook/react'
import { useAppForm } from '@/libraries/formulaire/hooks'
import { Calendar } from './Calendar'

const Demonstration = ({
  valeur,
  enAttente = false,
}: {
  valeur: Date | null
  enAttente?: boolean
}) => {
  const form = useAppForm({ defaultValues: { champ: valeur } })

  return (
    <form.AppForm>
      <form.AppField name="champ">
        {(field) => (
          <field.Calendar
            isPending={enAttente}
            locale="fr"
            defaultActiveStartDate={new Date('2026-01-01T12:00:00.000Z')}
          />
        )}
      </form.AppField>
    </form.AppForm>
  )
}

const meta: Meta<typeof Calendar> = {
  title: 'Librairies/formulaire/Calendar',
  component: Calendar,
}

export default meta

type Story = StoryObj<typeof Calendar>

export const Vide: Story = {
  name: 'Aucun jour choisi',
  render: () => <Demonstration valeur={null} />,
}

export const Rempli: Story = {
  name: 'Jour choisi',
  render: () => <Demonstration valeur={new Date('2026-01-14T12:00:00.000Z')} />,
}
