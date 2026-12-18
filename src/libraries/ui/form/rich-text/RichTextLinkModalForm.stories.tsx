import Button from '@codegouvfr/react-dsfr/Button'
import type { Meta, StoryObj } from '@storybook/react'
import { expect, screen, waitFor } from 'storybook/test'
import RichTextLinkModalForm from './RichTextLinkModalForm'
import { RichTextLinkModal } from './rich-text-link-modal'

const ouvrirLaModale = (
  bouton: HTMLElement,
  cliquer: (bouton: HTMLElement) => Promise<void>,
) =>
  waitFor(async () => {
    await cliquer(bouton)
    await expect(document.getElementById(RichTextLinkModal.id)).toHaveClass(
      'fr-modal--opened',
    )
  })

const meta: Meta<typeof RichTextLinkModalForm> = {
  title: 'Librairies/ui/Texte riche/RichTextLinkModalForm',
  component: RichTextLinkModalForm,
  args: { onSubmit: () => undefined },
  render: ({ onSubmit, url }) => (
    <>
      <Button {...RichTextLinkModal.buttonProps}>Lien</Button>
      <RichTextLinkModalForm onSubmit={onSubmit} url={url} />
    </>
  ),
}

export default meta

type Story = StoryObj<typeof RichTextLinkModalForm>

export const Ajout: Story = {
  name: 'Ajouter un lien',
  play: async ({ canvas, userEvent }) => {
    await ouvrirLaModale(canvas.getByRole('button'), userEvent.click)
  },
}

export const Modification: Story = {
  name: 'Modifier un lien',
  args: { url: 'https://exemple.fr' },
  play: async ({ canvas, userEvent }) => {
    await ouvrirLaModale(canvas.getByRole('button'), userEvent.click)
  },
}

export const LienInvalide: Story = {
  name: 'Lien invalide',
  tags: ['interaction'],
  args: { url: 'exemple' },
  play: async ({ canvas, userEvent }) => {
    await ouvrirLaModale(canvas.getByRole('button'), userEvent.click)
    await userEvent.click(screen.getByRole('button', { name: 'Modifier' }))
    await expect(
      screen.getByText(/Veuillez renseigner un lien valide, par exemple/),
    ).toBeVisible()
  },
}
