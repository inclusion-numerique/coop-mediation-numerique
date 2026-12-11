import type { Meta, StoryObj } from '@storybook/react'
import { Suspense } from 'react'
import { expect } from 'storybook/test'
import { useAppForm } from '@/libraries/formulaire/hooks'
import EditCardTanStack from './EditCardTanStack'

const Demonstration = ({
  remplie = true,
  modifiable = true,
}: {
  remplie?: boolean
  modifiable?: boolean
}) => {
  const form = useAppForm({
    defaultValues: { description: remplie ? 'Un lieu ouvert à tous.' : '' },
  })

  return (
    <EditCardTanStack
      title="Description du lieu"
      description="Décrivez ici le lieu et ses activités."
      form={form}
      isPending={false}
      noRefresh
      isEmpty={!remplie}
      canEdit={modifiable}
      view={<p className="fr-mb-0">Un lieu ouvert à tous.</p>}
      emptyState={
        <p className="fr-mb-0 fr-text-mention--grey">Non renseigné</p>
      }
      edition={
        <Suspense>
          <form.AppField name="description">
            {(field) => <field.Input isPending={false} label="Description" />}
          </form.AppField>
        </Suspense>
      }
    />
  )
}

const meta: Meta<typeof EditCardTanStack> = {
  title: 'Librairies/formulaire/EditCardTanStack',
  component: EditCardTanStack,
}

export default meta

type Story = StoryObj<typeof EditCardTanStack>

export const Lecture: Story = {
  name: 'Lecture',
  render: () => <Demonstration />,
}

export const Edition: Story = {
  name: 'Édition',
  render: () => <Demonstration />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      await canvas.findByRole('button', { name: 'Modifier' }),
    )
    await expect(
      await canvas.findByRole('textbox', { name: 'Description' }),
    ).toBeVisible()
  },
}

export const Vide: Story = {
  name: 'Vide',
  render: () => <Demonstration remplie={false} />,
}

export const LectureSeule: Story = {
  name: 'Lecture seule',
  render: () => <Demonstration modifiable={false} />,
}
