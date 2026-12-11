import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import TooltipIcon from './TooltipIcon'

const meta: Meta<typeof TooltipIcon> = {
  title: 'Librairies/ui/Composants/TooltipIcon',
  component: TooltipIcon,
  args: { tooltipId: 'infobulle-d-exemple' },
  render: (args) => (
    <div className="fr-p-10w">
      Durée moyenne
      <TooltipIcon {...args} />
      <span
        className="fr-tooltip fr-placement"
        id={args.tooltipId}
        role="tooltip"
        aria-hidden
      >
        Texte d’aide
      </span>
    </div>
  ),
}

export default meta

type Story = StoryObj<typeof TooltipIcon>

export const Nominal: Story = { name: 'Infobulle fermée' }

export const Ouverte: Story = {
  name: 'Infobulle ouverte',
  play: async ({ canvas, userEvent }) => {
    const bouton = canvas.getByRole('button')
    await waitFor(async () => {
      await userEvent.unhover(bouton)
      await userEvent.hover(bouton)
      await expect(canvas.getByText('Texte d’aide')).toHaveClass(
        'fr-tooltip--shown',
      )
    })
  },
}
