import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import { AideContextuelle } from './AideContextuelle'

const AIDE = 'L’année de naissance permet d’éviter les doublons.'

const meta: Meta<typeof AideContextuelle> = {
  title: 'Librairies/ui/Primitives/AideContextuelle',
  component: AideContextuelle,
  args: { libelle: 'année de naissance', children: <p>{AIDE}</p> },
  decorators: [
    (Story) => (
      <div className="fr-p-16v">
        {Story()}
        <p className="fr-mt-8v fr-mb-0">Suite du formulaire</p>
      </div>
    ),
  ],
}

export default meta

type Story = StoryObj<typeof AideContextuelle>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const bouton = ({ canvas }: Scenario) => canvas.getByRole('button')

const ouverte = ({ canvas }: Scenario) =>
  waitFor(() => expect(canvas.getByText(AIDE)).toBeVisible())

const fermee = ({ canvas }: Scenario) =>
  waitFor(() => expect(canvas.queryByText(AIDE)).not.toBeInTheDocument())

export const Fermee: Story = { name: 'Fermée' }

export const Ouverte: Story = {
  name: 'Ouverte',
  play: async (scenario) => {
    await scenario.userEvent.tab()
    await ouverte(scenario)
  },
}

export const NomDuBouton: Story = {
  name: 'Le bouton dit sur quoi porte l’aide',
  tags: ['interaction'],
  play: async (scenario) => {
    await expect(bouton(scenario)).toHaveAccessibleName(
      /^Plus d’information\s: année de naissance$/,
    )
  },
}

export const Description: Story = {
  name: 'L’aide ouverte décrit le bouton',
  tags: ['interaction'],
  play: async (scenario) => {
    await scenario.userEvent.tab()
    await waitFor(() =>
      expect(bouton(scenario)).toHaveAccessibleDescription(AIDE),
    )
  },
}

export const Conteneur: Story = {
  name: 'Le conteneur relié au bouton reste dans la page quand l’aide est fermée',
  tags: ['interaction'],
  play: async (scenario) => {
    const id = bouton(scenario).getAttribute('aria-describedby') ?? ''
    await expect(document.getElementById(id)).toBeInTheDocument()
  },
}

export const Role: Story = {
  name: 'L’aide ouverte est annoncée comme une infobulle',
  tags: ['interaction'],
  play: async (scenario) => {
    await scenario.userEvent.tab()
    await expect(await scenario.canvas.findByRole('tooltip')).toHaveTextContent(
      AIDE,
    )
  },
}

export const AuSurvol: Story = {
  name: 'Le survol ouvre l’aide',
  tags: ['interaction'],
  play: async (scenario) => {
    await scenario.userEvent.hover(bouton(scenario))
    await ouverte(scenario)
  },
}

export const FinDuSurvol: Story = {
  name: 'Quitter le bouton à la souris ferme l’aide',
  tags: ['interaction'],
  play: async (scenario) => {
    await scenario.userEvent.hover(bouton(scenario))
    await ouverte(scenario)
    await scenario.userEvent.hover(
      scenario.canvas.getByText('Suite du formulaire'),
    )
    await fermee(scenario)
  },
}

export const SurvolDeLAide: Story = {
  name: 'L’aide reste ouverte quand la souris passe dessus',
  tags: ['interaction'],
  play: async (scenario) => {
    await scenario.userEvent.hover(bouton(scenario))
    await ouverte(scenario)
    await scenario.userEvent.hover(scenario.canvas.getByText(AIDE))
    await new Promise((resolve) => setTimeout(resolve, 600))
    await ouverte(scenario)
  },
}

export const FinDuFocus: Story = {
  name: 'Quitter le bouton au clavier ferme l’aide',
  tags: ['interaction'],
  play: async (scenario) => {
    await scenario.userEvent.tab()
    await ouverte(scenario)
    await scenario.userEvent.tab()
    await fermee(scenario)
  },
}

export const Echap: Story = {
  name: 'Échap ferme l’aide',
  tags: ['interaction'],
  play: async (scenario) => {
    await scenario.userEvent.tab()
    await ouverte(scenario)
    await scenario.userEvent.keyboard('{Escape}')
    await fermee(scenario)
  },
}

export const EchapAuSurvol: Story = {
  name: 'Échap ferme l’aide ouverte au survol, sans bouger la souris',
  tags: ['interaction'],
  play: async (scenario) => {
    await scenario.userEvent.hover(bouton(scenario))
    await ouverte(scenario)
    await scenario.userEvent.keyboard('{Escape}')
    await fermee(scenario)
  },
}

export const EntreeFerme: Story = {
  name: 'Entrée ferme l’aide ouverte',
  tags: ['interaction'],
  play: async (scenario) => {
    await scenario.userEvent.tab()
    await ouverte(scenario)
    await scenario.userEvent.keyboard('{Enter}')
    await fermee(scenario)
  },
}

export const EntreeRouvre: Story = {
  name: 'Entrée rouvre l’aide fermée',
  tags: ['interaction'],
  play: async (scenario) => {
    await scenario.userEvent.tab()
    await ouverte(scenario)
    await scenario.userEvent.keyboard('{Enter}')
    await fermee(scenario)
    await scenario.userEvent.keyboard('{Enter}')
    await ouverte(scenario)
  },
}

export const EspaceFerme: Story = {
  name: 'Espace ferme l’aide ouverte',
  tags: ['interaction'],
  play: async (scenario) => {
    await scenario.userEvent.tab()
    await ouverte(scenario)
    await scenario.userEvent.keyboard(' ')
    await fermee(scenario)
  },
}

export const AuClic: Story = {
  name: 'Un clic laisse l’aide ouverte',
  tags: ['interaction'],
  play: async (scenario) => {
    await scenario.userEvent.click(bouton(scenario))
    await new Promise((resolve) => setTimeout(resolve, 600))
    await ouverte(scenario)
  },
}
