import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import { provide } from '@/libraries/nextjs/injection'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { identiteDuProfil } from '../../../../ui/presenters/mon-profil.presenter'
import { SE_DECONNECTER_KEY } from '../../action/se-deconnecter.key'
import { MonProfilPage } from './MonProfilPage'

const meta: Meta<typeof MonProfilPage> = {
  title: 'Pages/Utilisateurs/Mon profil',
  component: MonProfilPage,
  decorators: [
    (Story) => {
      provide(SE_DECONNECTER_KEY, async () => undefined)
      return Story()
    },
  ],
}

export default meta

type Story = StoryObj<typeof MonProfilPage>

export const AvecToutesLesSections: Story = {
  name: 'Avec toutes les sections',
  args: {
    identite: identiteDuProfil({
      name: 'Camille Exemple',
      email: 'camille.exemple@example.com',
      phone: '+33123456789',
    }),
    sections: {
      contrats: <p>Contrats de conseiller numérique</p>,
      mediation: <p>Activation de la médiation numérique</p>,
      suppression: <p>Suppression du compte</p>,
    },
  },
}

export const SansTelephoneNiSection: Story = {
  name: 'Sans téléphone ni section',
  args: {
    identite: identiteDuProfil({
      name: 'Camille Exemple',
      email: 'camille.exemple@example.com',
      phone: null,
    }),
    sections: { contrats: null, mediation: null, suppression: null },
  },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const avecDeconnexion: Decorator = (Story) => (
  <ActionTemoin bind={SE_DECONNECTER_KEY} reponse={undefined}>
    {Story()}
  </ActionTemoin>
)

const ouvrirLaModale = async ({ canvas, userEvent }: Scenario) => {
  await waitFor(() =>
    expect(
      document.querySelector('#update-profile-with-pro-connect-modal'),
    ).toHaveAttribute('data-fr-js-modal'),
  )
  await userEvent.click(canvas.getByRole('button', { name: 'Modifier' }))
  await canvas.findByRole('dialog')
}

const cliquerSur = ({ canvas, userEvent }: Scenario, bouton: string) =>
  userEvent.click(canvas.getByRole('button', { name: bouton }))

export const ModifierDansProConnect: Story = {
  name: 'Modifier ses informations déconnecte et mène à ProConnect',
  tags: ['interaction'],
  args: SansTelephoneNiSection.args ?? {},
  decorators: [avecDeconnexion],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await cliquerSur(scenario, 'Continuer vers ProConnect')

    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([
        '/redirection?url=https://identite.proconnect.gouv.fr/personal-information',
      ]),
    )
  },
}

export const RenoncerAModifier: Story = {
  name: 'Annuler ne déconnecte pas',
  tags: ['interaction'],
  args: SansTelephoneNiSection.args ?? {},
  decorators: [avecDeconnexion],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await cliquerSur(scenario, 'Annuler')

    await waitFor(() =>
      expect(scenario.canvas.queryByRole('dialog')).not.toBeInTheDocument(),
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}
