import type { Meta, StoryObj } from '@storybook/react'
import { expect, screen, waitFor } from 'storybook/test'
import { NomDepartement } from '@/libraries/departement'
import { CodeDepartement } from '@/libraries/insee'
import { Effectif } from '../../../../domain'
import CompteurDuReseau from '../components/CompteurDuReseau'
import DepartementComboBox from '../forms/DepartementComboBox'
import ReseauDuDepartementPage from './ReseauDuDepartementPage'

const meta: Meta<typeof ReseauDuDepartementPage> = {
  title: 'Pages/Mon réseau/Réseau du département',
  component: ReseauDuDepartementPage,
  args: {
    reseau: {
      departement: {
        code: CodeDepartement('69'),
        nom: NomDepartement('Rhône'),
      },
      acteurs: Effectif(1234),
      lieux: Effectif(567),
    },
  },
}

export default meta

type Story = StoryObj<typeof ReseauDuDepartementPage>

export const HorsDispositif: Story = {
  name: 'Hors dispositif Conseiller numérique',
  args: { estConseillerNumerique: false },
}

export const ConseillerNumerique: Story = {
  name: 'Conseiller numérique',
  args: { estConseillerNumerique: true },
}

const estAuPremierPlanDevant = (
  devant: Element | undefined,
  derriere: Element,
) => {
  const { left, top, width, height } = derriere.getBoundingClientRect()
  const visible = document.elementFromPoint(left + width / 2, top + height / 2)
  return devant?.contains(visible) ?? false
}

export const ListeParDessusLesCompteurs: Story = {
  name: 'La liste des départements passe devant les compteurs',
  tags: ['interaction'],
  args: { estConseillerNumerique: false },
  render: ({ reseau }) => (
    <div style={{ maxWidth: 400 }}>
      <DepartementComboBox defaultDepartement={reseau.departement} />
      <CompteurDuReseau
        count={reseau.acteurs}
        label="Acteurs de l’inclusion numérique"
        iconId="fr-icon-account-line"
        href="/acteurs"
        linkLabel="Voir l’annuaire des acteurs"
      />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const icone = document.querySelector('.icone-dans-un-carre') as Element
    await userEvent.click(
      canvas.getByRole('button', {
        name: 'Afficher la liste des départements',
      }),
    )
    const [liste] = await screen.findAllByRole('listbox')

    await waitFor(() => expect(estAuPremierPlanDevant(liste, icone)).toBe(true))
  },
}
