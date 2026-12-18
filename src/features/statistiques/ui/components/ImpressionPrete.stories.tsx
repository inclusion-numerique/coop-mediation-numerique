import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { expect } from 'storybook/test'
import { useImpressionPrete } from '../hooks/use-impression-prete'
import { ImpressionPrete, ImpressionPreteProvider } from './ImpressionPrete'

const Etat = () => (
  <p role="status">
    {useImpressionPrete() ? 'Impression prête' : 'Impression en attente'}
  </p>
)

const Demonstration = () => {
  const [requete, setRequete] = useState('')
  const [recue, setRecue] = useState('')

  return (
    <ImpressionPreteProvider requete={requete}>
      <button type="button" onClick={() => setRequete('types=individuel')}>
        Filtrer
      </button>
      <button type="button" onClick={() => setRecue(requete)}>
        Recevoir les données
      </button>
      {recue === requete && <ImpressionPrete key={requete} />}
      <Etat />
    </ImpressionPreteProvider>
  )
}

const meta: Meta<typeof Demonstration> = {
  title: 'Statistiques/ImpressionPrete',
  component: Demonstration,
}

export default meta

type Story = StoryObj<typeof Demonstration>

export const ApresUnFiltre: Story = {
  name: 'Un nouveau filtre attend ses données et garde le focus',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    const filtrer = canvas.getByRole('button', { name: 'Filtrer' })
    await expect(canvas.getByText('Impression prête')).toBeVisible()
    await userEvent.click(filtrer)

    await expect(canvas.getByText('Impression en attente')).toBeVisible()
    await expect(filtrer).toHaveFocus()
  },
}

export const DonneesRecues: Story = {
  name: 'L’impression est prête quand les données du filtre arrivent',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Filtrer' }))
    await userEvent.click(
      canvas.getByRole('button', { name: 'Recevoir les données' }),
    )

    await expect(await canvas.findByText('Impression prête')).toBeVisible()
  },
}
