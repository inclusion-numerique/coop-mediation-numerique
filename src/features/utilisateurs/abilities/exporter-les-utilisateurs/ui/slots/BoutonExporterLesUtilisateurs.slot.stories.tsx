import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor, within } from 'storybook/test'
import { BoutonExporterLesUtilisateurs } from './BoutonExporterLesUtilisateurs.slot'

const meta: Meta<typeof BoutonExporterLesUtilisateurs> = {
  title: 'Slots/Utilisateurs/Exporter les utilisateurs',
  component: BoutonExporterLesUtilisateurs,
  tags: ['interaction'],
  args: { requete: '', libelles: [], nombre: 42, recherche: null },
}

export default meta

type Story = StoryObj<typeof BoutonExporterLesUtilisateurs>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const modale = ({ canvas }: Scenario) =>
  canvas.findByRole('dialog', { name: /Exporter la liste des 42 utilisateurs/ })

const ouvrirLaModale = async (scenario: Scenario) => {
  await waitFor(() =>
    expect(document.querySelector('#export-utilisateurs')).toHaveAttribute(
      'data-fr-js-modal',
    ),
  )
  await scenario.userEvent.click(
    scenario.canvas.getByRole('button', { name: 'Exporter' }),
  )
  await modale(scenario)
}

export const AvecFiltres: Story = {
  name: 'Avant d’exporter, on relit sa recherche et ses filtres',
  args: { libelles: ['Rôles : Médiateur'], recherche: 'Camille' },
  play: async (scenario) => {
    await ouvrirLaModale(scenario)

    const contenu = within(await modale(scenario))
    await expect(contenu.getByText('Recherche : Camille')).toBeVisible()
    await expect(contenu.getByText('Rôles : Médiateur')).toBeVisible()
  },
}

export const SansFiltre: Story = {
  name: 'Sans filtre, on est prévenu que tout sera exporté',
  play: async (scenario) => {
    await ouvrirLaModale(scenario)

    await expect(
      scenario.canvas.getByText(/tous les utilisateurs seront exportés/),
    ).toBeVisible()
  },
}

export const Annulation: Story = {
  name: 'Annuler referme sans rien exporter',
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await scenario.userEvent.click(
      scenario.canvas.getByRole('button', { name: 'Annuler' }),
    )

    await waitFor(() =>
      expect(scenario.canvas.queryByRole('dialog')).not.toBeInTheDocument(),
    )
  },
}
