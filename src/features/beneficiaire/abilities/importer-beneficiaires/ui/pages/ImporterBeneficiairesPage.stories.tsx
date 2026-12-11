import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import { ImporterBeneficiairesPage } from './ImporterBeneficiairesPage'

const meta: Meta<typeof ImporterBeneficiairesPage> = {
  title: 'Pages/Bénéficiaire/Importer des bénéficiaires',
  component: ImporterBeneficiairesPage,
}

export default meta

type Story = StoryObj<typeof ImporterBeneficiairesPage>

export const Nominal: Story = {
  name: 'Importer des bénéficiaires',
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const verifierLeFichier = async ({ canvas, userEvent }: Scenario) =>
  userEvent.click(
    await canvas.findByRole('button', {
      name: 'Vérifier le fichier avant import',
    }),
  )

const choisirUnFichier = ({ canvas, userEvent }: Scenario) =>
  userEvent.upload(
    canvas.getByLabelText(/Importer le fichier/),
    new File(['contenu'], 'beneficiaires.xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
  )

export const FichierManquant: Story = {
  name: 'Sans fichier, l’analyse est refusée jusqu’à ce qu’on en choisisse un',
  tags: ['interaction'],
  play: async (scenario) => {
    await verifierLeFichier(scenario)
    const refus = await scenario.canvas.findByText(
      'Veuillez sélectionner un fichier',
    )
    await choisirUnFichier(scenario)

    await waitFor(() => expect(refus).not.toBeInTheDocument())
  },
}
