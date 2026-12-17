import type { Meta, StoryObj } from '@storybook/react'
import { expect, screen } from 'storybook/test'
import SkipLinksPortal from './SkipLinksPortal'

const meta: Meta<typeof SkipLinksPortal> = {
  title: 'Librairies/liens-d-evitement/SkipLinksPortal',
  component: SkipLinksPortal,
  args: { elementId: 'emplacement-des-liens' },
  render: (args) => (
    <>
      <div id="emplacement-des-liens" />
      <SkipLinksPortal {...args} />
      <main id="contenu" className="fr-pt-10w">
        <p>Contenu de la page</p>
      </main>
    </>
  ),
}

export default meta

type Story = StoryObj<typeof SkipLinksPortal>

export const Nominal: Story = {
  name: 'Liens affichés à la prise de focus',
  play: async () => {
    const lien = await screen.findByRole('link', { name: 'Contenu' })
    lien.focus()
    await expect(lien).toHaveFocus()
  },
}
