import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { expect, screen } from 'storybook/test'
import { ChoixDuDepartement } from './ChoixDuDepartement'

const meta: Meta<typeof ChoixDuDepartement> = {
  title: 'Librairies/departement/ChoixDuDepartement',
  component: ChoixDuDepartement,
  args: {
    libelle: 'Département',
    indice: 'Le réseau du département choisi s’affiche',
    departement: null,
  },
}

export default meta

type Story = StoryObj<typeof ChoixDuDepartement>

export const Vide: Story = { name: 'Aucun département' }

export const Choisi: Story = {
  name: 'Département choisi',
  args: { departement: { code: '69', nom: 'Rhône' } },
}

export const Ouvert: Story = {
  name: 'Liste ouverte',
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('combobox'), 'ardeche')
    await expect(
      await screen.findByRole('option', { name: 'Ardèche · 07' }),
    ).toBeVisible()
  },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const ChoixAffiche = () => {
  const [choisi, setChoisi] = useState('Aucun choix')

  return (
    <>
      <ChoixDuDepartement
        libelle="Département"
        departement={{ code: '69', nom: 'Rhône' }}
        onChoix={({ code }) => setChoisi(code)}
      />
      <output aria-label="Département choisi">{choisi}</output>
    </>
  )
}

const rechercher = async ({ canvas, userEvent }: Scenario, nom: string) => {
  const champ = canvas.getByRole('combobox', { name: 'Département' })
  await userEvent.clear(champ)
  await userEvent.type(champ, nom)
  await screen.findAllByRole('option')
}

const choix = ({ canvas }: Scenario) =>
  canvas.getByLabelText('Département choisi')

export const ChoixAuClavier: Story = {
  name: 'Entrée choisit le département mis en avant',
  tags: ['interaction'],
  render: () => <ChoixAffiche />,
  play: async (scenario) => {
    await rechercher(scenario, 'ardeche')
    await scenario.userEvent.keyboard('{ArrowDown}{Enter}')

    await expect(choix(scenario)).toHaveTextContent('07')
  },
}

export const ChoixALaSouris: Story = {
  name: 'Cliquer choisit le département',
  tags: ['interaction'],
  render: () => <ChoixAffiche />,
  play: async (scenario) => {
    await rechercher(scenario, 'ardeche')
    await scenario.userEvent.click(
      screen.getByRole('option', { name: 'Ardèche · 07' }),
    )

    await expect(choix(scenario)).toHaveTextContent('07')
  },
}

export const ParcoursSansChoix: Story = {
  name: 'Parcourir la liste ne choisit rien',
  tags: ['interaction'],
  render: () => <ChoixAffiche />,
  play: async (scenario) => {
    await rechercher(scenario, 'seine')
    await scenario.userEvent.keyboard('{ArrowDown}{ArrowDown}')

    await expect(choix(scenario)).toHaveTextContent('Aucun choix')
  },
}

export const NombreDeResultats: Story = {
  name: 'Le nombre de départements trouvés est annoncé',
  tags: ['interaction'],
  render: () => <ChoixAffiche />,
  play: async (scenario) => {
    await rechercher(scenario, 'ardeche')

    await expect(
      await scenario.canvas.findByText('1 résultat'),
    ).toHaveAttribute('role', 'status')
  },
}
