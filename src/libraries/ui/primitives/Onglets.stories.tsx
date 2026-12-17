import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { expect } from 'storybook/test'
import { ListeDOnglets, type Onglet, Onglets, PanneauDOnglet } from './Onglets'

type Vue = 'mois' | 'jour' | 'annee'

const ONGLETS: readonly Onglet<Vue>[] = [
  { valeur: 'mois', libelle: 'Par mois' },
  { valeur: 'jour', libelle: 'Par jour' },
  { valeur: 'annee', libelle: 'Par année' },
]

const Exemple = ({ petit = false }: { petit?: boolean }) => {
  const [vue, setVue] = useState<Vue>('mois')

  return (
    <Onglets valeur={vue} onglets={ONGLETS} onChange={setVue}>
      <ListeDOnglets
        libelle="Affichage des données"
        onglets={ONGLETS}
        petit={petit}
      />
      {ONGLETS.map(({ valeur }) => (
        <PanneauDOnglet
          key={valeur}
          valeur={valeur}
          libelle={`Données, ${valeur}`}
        >
          <p className="fr-mt-2w fr-mb-0">Contenu : {valeur}</p>
        </PanneauDOnglet>
      ))}
    </Onglets>
  )
}

const meta: Meta<typeof Exemple> = {
  title: 'Librairies/ui/Onglets',
  component: Exemple,
}

export default meta

type Story = StoryObj<typeof Exemple>

export const Normal: Story = { name: 'Taille normale' }

export const Petit: Story = { name: 'Petite taille', args: { petit: true } }

export const AuxFleches: Story = {
  name: 'Les flèches changent d’onglet',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    await userEvent.keyboard('{ArrowRight}')

    await expect(
      await canvas.findByRole('tabpanel', { name: 'Données, jour' }),
    ).toBeVisible()
  },
}

export const UnSeulArret: Story = {
  name: 'La liste ne prend qu’un arrêt de tabulation',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    await userEvent.tab()

    await expect(canvas.getByRole('tabpanel')).toHaveFocus()
  },
}

export const RetourApresUnClic: Story = {
  name: 'Après un clic, la tabulation revient sur l’onglet choisi',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    const onglet = canvas.getByRole('tab', { name: 'Par jour' })
    await userEvent.click(onglet)
    await userEvent.tab({ shift: true })
    await userEvent.tab()

    await expect(onglet).toHaveFocus()
  },
}
