import Tag from '@codegouvfr/react-dsfr/Tag'
import type { Meta, StoryObj } from '@storybook/react'
import { Coordination, Dispositif } from '../../domain'
import { MesOutilsPage } from './MesOutilsPage'

const meta: Meta<typeof MesOutilsPage> = {
  title: 'Pages/Outils/Mes outils',
  component: MesOutilsPage,
}

export default meta

type Story = StoryObj<typeof MesOutilsPage>

export const Mediateur: Story = {
  name: 'Médiateur hors dispositif',
  args: {
    profil: {
      coordination: Coordination('SansCoordination'),
      dispositif: Dispositif('HorsDispositif'),
    },
    rdvServicePublic: {
      lien: 'https://rdv.example.org',
      integrationDisponible: true,
      etiquette: null,
    },
  },
}

export const CoordinateurDuDispositif: Story = {
  name: 'Coordinateur du dispositif Conseiller numérique',
  args: {
    profil: {
      coordination: Coordination('Coordinateur'),
      dispositif: Dispositif('ConseillerNumerique'),
    },
    rdvServicePublic: {
      lien: 'https://rdv.example.org',
      integrationDisponible: false,
      etiquette: <Tag small>Compte connecté</Tag>,
    },
  },
}
