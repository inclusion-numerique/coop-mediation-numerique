import type { Meta, StoryObj } from '@storybook/react'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import RichTextFormMenuBar from './RichTextFormMenuBar'

const extensions = [StarterKit.configure({ link: { openOnClick: false } })]

const BarreEtEditeur = ({ contenu }: { contenu: string }) => {
  const editor = useEditor({
    extensions,
    content: contenu,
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
