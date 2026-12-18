import Notice from '@codegouvfr/react-dsfr/Notice'
import type { Meta, StoryObj } from '@storybook/react'
import { ficheDeLOutil } from '../presenters/fiche-de-l-outil.presenter'
import { OutilPage } from './OutilPage'

const sites = { rdvServicePublic: 'https://rdv.example.org' }

const meta: Meta<typeof OutilPage> = {
  title: 'Pages/Outils/Fiche d’un outil',
  component: OutilPage,
}

export default meta

type Story = StoryObj<typeof OutilPage>

export const AvecAcces: Story = {
  name: 'Avec un accès décrit',
  args: { ...ficheDeLOutil('aidants-connect', sites), slug: 'aidants-connect' },
}

export const AvecPartage: Story = {
  name: 'Avec un lien à partager',
  args: { ...ficheDeLOutil('abc-diag', sites), slug: 'abc-diag' },
}

export const SansAcces: Story = {
  name: 'Sans accès, bientôt disponible',
  args: {
    ...ficheDeLOutil(
      'cartographie-nationale-des-lieux-d-inclusion-numerique',
      sites,
    ),
    slug: 'cartographie-nationale-des-lieux-d-inclusion-numerique',
    notice: 'Cet outil sera bientôt disponible',
  },
}

export const AvecEmplacements: Story = {
  name: 'Avec un avis et un accès fournis',
  args: {
    ...ficheDeLOutil('rdv-service-public', sites),
    slug: 'rdv-service-public',
    emplacements: {
      avis: <Notice className="fr-mb-6v" title="Avis sur l’intégration" />,
      acces: <p className="fr-mb-0">Accès à l’intégration</p>,
    },
  },
}
