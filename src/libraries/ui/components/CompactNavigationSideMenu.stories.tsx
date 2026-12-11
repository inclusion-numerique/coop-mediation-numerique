import type { Meta, StoryObj } from '@storybook/react'
import CompactNavigationSideMenu from './CompactNavigationSideMenu'

const meta: Meta<typeof CompactNavigationSideMenu> = {
  title: 'Librairies/ui/Composants/CompactNavigationSideMenu',
  component: CompactNavigationSideMenu,
  args: { contentId: 'contenu', burgerMenuButtonText: 'Sommaire' },
}

export default meta

type Story = StoryObj<typeof CompactNavigationSideMenu>

export const Nominal: Story = {
  name: 'Sommaire d’une page',
  args: {
    items: [
      { text: 'Mes informations', linkProps: { href: '#informations' } },
      { text: 'Mes lieux', linkProps: { href: '#lieux' } },
      { text: 'Mon équipe', linkProps: { href: '#equipe' } },
    ],
  },
}

export const AvecSousNiveau: Story = {
  name: 'Avec un sous-niveau',
  args: {
    title: 'Sommaire',
    items: [
      { text: 'Mes informations', linkProps: { href: '#informations' } },
      {
        text: 'Mon activité',
        linkProps: { href: '#activite' },
        items: [
          { text: 'Mes lieux', linkProps: { href: '#lieux' } },
          { text: 'Mon équipe', linkProps: { href: '#equipe' } },
        ],
      },
    ],
  },
}
