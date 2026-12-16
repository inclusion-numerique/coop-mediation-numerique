import type { Meta, StoryObj } from '@storybook/react'
import { expect, screen, waitFor, within } from 'storybook/test'
import { RichTextarea } from './RichTextarea'

const meta: Meta<typeof RichTextarea> = {
  title: 'Librairies/ui/Primitives/RichTextarea',
  component: RichTextarea,
  args: {
    id: 'notes',
    label: 'Notes',
    hint: 'Visibles par vous seulement',
  },
}

export default meta

type Story = StoryObj<typeof RichTextarea>

export const Vide: Story = {
  name: 'Vide',
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole('textbox', { name: /Notes/ }),
    ).toBeVisible()
  },
}

export const AvecContenu: Story = {
  name: 'Avec un texte mis en forme',
  args: {
    value:
      '<h2>Bienvenue</h2><p>Un texte en <strong>gras</strong> avec <a href="https://exemple.fr">un lien</a>.</p><ul><li><p>Premier point</p></li><li><p>Second point</p></li></ul>',
  },
}

export const Desactivee: Story = {
  name: 'Désactivée',
  args: { value: '<p>Un texte non modifiable.</p>', disabled: true },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole('textbox', { name: /Notes/ }),
    ).toHaveAttribute('contenteditable', 'false')
  },
}

export const EnErreur: Story = {
  name: 'En erreur',
  args: { erreur: 'Veuillez renseigner une note' },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole('textbox', { name: /Notes/ }),
    ).toHaveAccessibleDescription('Veuillez renseigner une note')
  },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const lienExistant = 'https://coop-numerique.anct.gouv.fr'

const avecUnLien = { value: `<p><a href="${lienExistant}">La Coop</a></p>` }

const champDuLien = async () =>
  within(await screen.findByRole('dialog')).findByRole('textbox')

const ouvrirLaModaleDuLien = async ({ canvas, userEvent }: Scenario) => {
  await userEvent.click(await canvas.findByText('La Coop'))
  await waitFor(() => expect(canvas.getByTestId('Lien-button')).toBeEnabled())
  await waitFor(() =>
    expect(
      document.getElementById('rich-input-form-link-config'),
    ).toHaveAttribute('data-fr-js-modal'),
  )
  await userEvent.click(canvas.getByTestId('Lien-button'))
  const modale = await screen.findByRole('dialog')
  await waitFor(() => expect(modale).toHaveClass('fr-modal--opened'))
  await waitFor(() =>
    expect(modale.contains(document.activeElement)).toBe(true),
  )
}

const remplacerLeLien = async ({ userEvent }: Scenario, lien: string) => {
  await userEvent.clear(await champDuLien())
  await userEvent.type(await champDuLien(), lien)
}

const cliquerSur = ({ userEvent }: Scenario, bouton: string) =>
  userEvent.click(screen.getByRole('button', { name: bouton }))

export const LienExistant: Story = {
  name: 'Le lien existant est proposé à la modification',
  tags: ['interaction'],
  args: avecUnLien,
  play: async (scenario) => {
    await ouvrirLaModaleDuLien(scenario)

    await expect(await champDuLien()).toHaveValue(lienExistant)
  },
}

export const LienVide: Story = {
  name: 'Un lien vidé est refusé',
  tags: ['interaction'],
  args: avecUnLien,
  play: async (scenario) => {
    await ouvrirLaModaleDuLien(scenario)
    await scenario.userEvent.clear(await champDuLien())
    await cliquerSur(scenario, 'Modifier')

    await expect(
      await screen.findByText(
        /Veuillez renseigner un lien valide, par exemple/,
      ),
    ).toBeVisible()
  },
}

export const LienRemplace: Story = {
  name: 'Modifier remplace le lien',
  tags: ['interaction'],
  args: avecUnLien,
  play: async (scenario) => {
    await ouvrirLaModaleDuLien(scenario)
    await remplacerLeLien(scenario, 'https://inclusion-numerique.anct.gouv.fr')
    await cliquerSur(scenario, 'Modifier')

    await waitFor(() =>
      expect(scenario.canvas.getByText('La Coop')).toHaveAttribute(
        'href',
        'https://inclusion-numerique.anct.gouv.fr',
      ),
    )
  },
}

export const LienRetire: Story = {
  name: 'Supprimer le lien garde le texte',
  tags: ['interaction'],
  args: avecUnLien,
  play: async (scenario) => {
    await ouvrirLaModaleDuLien(scenario)
    await cliquerSur(scenario, 'Supprimer le lien')

    await waitFor(() =>
      expect(scenario.canvas.getByText('La Coop')).not.toHaveAttribute('href'),
    )
  },
}
