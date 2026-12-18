import type { Meta, StoryObj } from '@storybook/react'
import { DescriptionDuTag, Effectif, NomDuTag, TagId } from '../../../../domain'
import { proportion } from '../../domain'
import { UsageDesTagsPage } from './UsageDesTagsPage'

const meta: Meta<typeof UsageDesTagsPage> = {
  title: 'Pages/Tags/Usage des tags',
  component: UsageDesTagsPage,
}

export default meta

type Story = StoryObj<typeof UsageDesTagsPage>

export const Nominal: Story = {
  name: 'Tags utilisés',
  args: {
    createursDeTagsUtilises: proportion(Effectif(420), Effectif(1200)),
    activitesAvecUnTag: proportion(Effectif(12_850), Effectif(98_000)),
    tagsLesPlusUtilises: [
      {
        id: TagId('00000000-0000-4000-8000-000000000011'),
        nom: NomDuTag('France Numérique Ensemble'),
        description: null,
        portee: 'National',
        utilisations: Effectif(3200),
        accompagnements: Effectif(8450),
      },
      {
        id: TagId('00000000-0000-4000-8000-000000000012'),
        nom: NomDuTag('Bus numérique'),
        description: DescriptionDuTag('Permanences itinérantes du département'),
        portee: 'Departemental',
        utilisations: Effectif(640),
        accompagnements: Effectif(1280),
      },
      {
        id: TagId('00000000-0000-4000-8000-000000000013'),
        nom: NomDuTag('Semaine du numérique'),
        description: null,
        portee: 'Equipe',
        utilisations: Effectif(82),
        accompagnements: Effectif(97),
      },
      {
        id: TagId('00000000-0000-4000-8000-000000000014'),
        nom: NomDuTag('Atelier parentalité'),
        description: null,
        portee: 'Personnel',
        utilisations: Effectif(12),
        accompagnements: Effectif(1),
      },
    ],
  },
}

export const Vide: Story = {
  name: 'Aucun tag utilisé',
  args: {
    createursDeTagsUtilises: proportion(Effectif(0), Effectif(0)),
    activitesAvecUnTag: proportion(Effectif(0), Effectif(0)),
    tagsLesPlusUtilises: [],
  },
}
