import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
import TexteRiche from './TexteRiche'

const meta: Meta<typeof TexteRiche> = {
  title: 'Librairies/texte-riche/TexteRiche',
  component: TexteRiche,
}

export default meta

type Story = StoryObj<typeof TexteRiche>

const contenu = (canvasElement: HTMLElement): string =>
  canvasElement.firstElementChild?.innerHTML ?? ''

const NOTE_MISE_EN_FORME =
  '<p><strong>Gras</strong> et <em>italique</em></p><ul><li>un</li><li>deux</li></ul><ol><li>premier</li></ol><p><a href="http://exemple.fr" target="_blank" rel="noopener noreferrer nofollow">un lien</a></p>'

export const MiseEnForme: Story = {
  name: 'Garde une note mise en forme, avec ses listes et ses liens web',
  args: { html: NOTE_MISE_EN_FORME },
  play: async ({ canvasElement }) => {
    await expect(contenu(canvasElement)).toBe(NOTE_MISE_EN_FORME)
  },
}

export const Script: Story = {
  name: 'Retire un script',
  args: {
    html: '<p>Note</p><script>window.piege = true</script>',
  },
  play: async ({ canvasElement }) => {
    await expect(contenu(canvasElement)).toBe('<p>Note</p>')
  },
}

export const ImageAvecGestionnaire: Story = {
  name: 'Retire une image et son gestionnaire d’erreur',
  args: {
    html: '<p>Note</p><img src="x" onerror="window.piege = true">',
  },
  play: async ({ canvasElement }) => {
    await expect(contenu(canvasElement)).toBe('<p>Note</p>')
  },
}

export const LienJavascript: Story = {
  name: 'Remplace un lien javascript par son texte',
  args: {
    html: '<p><a href="javascript:window.piege = true">lien</a></p>',
  },
  play: async ({ canvasElement }) => {
    await expect(contenu(canvasElement)).toBe('<p>lien</p>')
  },
}

export const Style: Story = {
  name: 'Retire les styles, en attribut comme en feuille',
  args: {
    html: '<style>p { display: none }</style><p style="position: fixed">Note</p>',
  },
  play: async ({ canvasElement }) => {
    await expect(contenu(canvasElement)).toBe('<p>Note</p>')
  },
}
