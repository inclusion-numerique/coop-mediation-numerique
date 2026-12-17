import type { Meta, StoryObj } from '@storybook/react'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { expect, screen, waitFor, within } from 'storybook/test'
import RichTextFormMenuBar from './RichTextFormMenuBar'

const extensions = [StarterKit.configure({ link: { openOnClick: false } })]

const BarreEtEditeur = ({ contenu }: { contenu: string }) => {
  const editor = useEditor({
    extensions,
    content: contenu,
    editorProps: { attributes: { 'aria-label': 'Texte' } },
    immediatelyRender: false,
  })

  return (
    editor && (
      <>
        <RichTextFormMenuBar editor={editor} />
        <EditorContent editor={editor} className="texte-riche__saisie" />
      </>
    )
  )
}

const meta: Meta<typeof RichTextFormMenuBar> = {
  title: 'Librairies/ui/Texte riche/RichTextFormMenuBar',
  component: RichTextFormMenuBar,
}

export default meta

type Story = StoryObj<typeof RichTextFormMenuBar>

export const Nominal: Story = {
  name: 'Curseur dans un paragraphe',
  render: () => <BarreEtEditeur contenu="<p>Bienvenue</p>" />,
}

export const MisesEnFormeActives: Story = {
  name: 'Titre en gras avec un lien',
  render: () => (
    <BarreEtEditeur contenu='<h2><a href="https://exemple.fr"><strong>Bienvenue</strong></a></h2>' />
  ),
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const editeur = ({ canvas }: Scenario) => canvas.findByRole('textbox')

const selectionnerTout = async (scenario: Scenario) => {
  await scenario.userEvent.click(await editeur(scenario))
  await scenario.userEvent.keyboard('{Control>}a{/Control}')
}

const boutonLien = ({ canvas }: Scenario) =>
  canvas.getByRole('button', { name: 'Lien' })

const ouvrirLaModaleDuLien = async (scenario: Scenario) => {
  await waitFor(() =>
    expect(
      document.getElementById('rich-input-form-link-config'),
    ).toHaveAttribute('data-fr-js-modal'),
  )
  await scenario.userEvent.click(boutonLien(scenario))
  const modale = await screen.findByRole('dialog')
  await waitFor(() => expect(modale).toHaveClass('fr-modal--opened'))
  await waitFor(() =>
    expect(modale.contains(document.activeElement)).toBe(true),
  )
}

export const LienPropose: Story = {
  name: 'Sélectionner un texte permet d’y poser un lien',
  tags: ['interaction'],
  render: () => <BarreEtEditeur contenu="<p>La Coop</p>" />,
  play: async (scenario) => {
    await selectionnerTout(scenario)

    await waitFor(() => expect(boutonLien(scenario)).toBeEnabled())
  },
}

export const LienPose: Story = {
  name: 'Le lien saisi se pose sur le texte sélectionné',
  tags: ['interaction'],
  render: () => <BarreEtEditeur contenu="<p>La Coop</p>" />,
  play: async (scenario) => {
    await selectionnerTout(scenario)
    await waitFor(() => expect(boutonLien(scenario)).toBeEnabled())
    await ouvrirLaModaleDuLien(scenario)
    await scenario.userEvent.type(
      within(screen.getByRole('dialog')).getByRole('textbox'),
      'https://coop-numerique.anct.gouv.fr',
    )
    await scenario.userEvent.click(
      screen.getByRole('button', { name: 'Ajouter' }),
    )

    await waitFor(
      () =>
        expect(
          document.querySelector('.texte-riche__saisie a'),
        ).toHaveAttribute('href', 'https://coop-numerique.anct.gouv.fr'),
      { timeout: 5000 },
    )
  },
}

export const GrasSignale: Story = {
  name: 'Sélectionner un texte en gras enfonce le bouton Gras',
  tags: ['interaction'],
  render: () => <BarreEtEditeur contenu="<p><strong>La Coop</strong></p>" />,
  play: async (scenario) => {
    await selectionnerTout(scenario)

    await waitFor(() =>
      expect(
        scenario.canvas.getByRole('button', { name: 'Gras', pressed: true }),
      ).toBeVisible(),
    )
  },
}
