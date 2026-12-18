'use client'

import { type Editor, useEditorState } from '@tiptap/react'
import classNames from 'classnames'
import { type MouseEventHandler, useState } from 'react'
import { noop } from '@/libraries/ui/form/rich-text/noop'
import RichTextLinkModalForm from '@/libraries/ui/form/rich-text/RichTextLinkModalForm'
import {
  type EditLinkOptions,
  isSelectionOkForLink,
  linkCommandHandler,
} from '@/libraries/ui/form/rich-text/rich-text-link-feature'

const MenuButton = ({
  title,
  active,
  bascule = true,
  disabled,
  onClick,
  icon,
}: {
  title: string
  icon: string
  onClick: MouseEventHandler<HTMLButtonElement>
  active?: boolean
  bascule?: boolean
  disabled?: boolean
}) => (
  <button
    data-testid={`${title}-button`}
    title={title}
    aria-label={title}
    aria-pressed={bascule ? (active ?? false) : undefined}
    className={classNames(
      icon,
      'texte-riche__bouton',
      {
        'texte-riche__bouton--actif': active,
      },
      'fr-icon--sm',
    )}
    type="button"
    disabled={disabled}
    onClick={(event) => {
      event.preventDefault()
      onClick(event)
    }}
  />
)

const etatDeLaBarre = ({ editor }: { editor: Editor }) => ({
  titre1: editor.isActive('heading', { level: 2 }),
  titre2: editor.isActive('heading', { level: 3 }),
  titre3: editor.isActive('heading', { level: 4 }),
  gras: editor.isActive('bold'),
  italique: editor.isActive('italic'),
  listeOrdonnee: editor.isActive('orderedList'),
  listeNonOrdonnee: editor.isActive('bulletList'),
  lien: editor.isActive('link'),
  lienPossible: editor.isActive('link') || isSelectionOkForLink(editor),
})

const RichTextFormMenuBar = ({
  editor,
  disabled = false,
}: {
  editor: Editor
  disabled?: boolean | undefined
}) => {
  const [editLink, setEditLink] = useState<EditLinkOptions>({
    onSubmit: noop,
  })

  const onLinkClick = linkCommandHandler(editor, setEditLink)

  const etat = useEditorState({ editor, selector: etatDeLaBarre })

  return (
    <>
      <fieldset
        className="texte-riche__barre-d-outils"
        aria-label="Mise en forme"
      >
        <MenuButton
          title="Titre 1"
          icon="fr-icon-h-1"
          onClick={() => {
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }}
          disabled={disabled}
          active={etat.titre1}
        />
        <MenuButton
          title="Titre 2"
          icon="fr-icon-h-2"
          onClick={() => {
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }}
          disabled={disabled}
          active={etat.titre2}
        />
        <MenuButton
          title="Titre 3"
          icon="fr-icon-h-3"
          onClick={() => {
            editor.chain().focus().toggleHeading({ level: 4 }).run()
          }}
          disabled={disabled}
          active={etat.titre3}
        />
        <div className="texte-riche__separateur" />
        <MenuButton
          title="Gras"
          icon="fr-icon-bold"
          onClick={() => {
            editor.chain().focus().toggleBold().run()
          }}
          disabled={disabled}
          active={etat.gras}
        />
        <MenuButton
          title="Italique"
          icon="fr-icon-italic"
          onClick={() => {
            editor.chain().focus().toggleItalic().run()
          }}
          disabled={disabled}
          active={etat.italique}
        />
        <div className="texte-riche__separateur" />
        <MenuButton
          title="Liste ordonnée"
          icon="fr-icon-list-ordered"
          onClick={() => {
            editor.chain().focus().toggleOrderedList().run()
          }}
          disabled={disabled}
          active={etat.listeOrdonnee}
        />
        <MenuButton
          title="Liste non ordonnée"
          icon="fr-icon-list-unordered"
          onClick={() => {
            editor.chain().focus().toggleBulletList().run()
          }}
          disabled={disabled}
          active={etat.listeNonOrdonnee}
        />
        <div className="texte-riche__separateur" />
        <MenuButton
          title="Lien"
          icon="fr-icon-link"
          onClick={() => {
            onLinkClick()
          }}
          disabled={disabled || !etat.lienPossible}
          active={etat.lien}
          bascule={false}
        />
      </fieldset>
      <RichTextLinkModalForm
        onSubmit={editLink.onSubmit}
        url={editLink.url}
        onCancel={editLink.onCancel}
      />
    </>
  )
}

export default RichTextFormMenuBar
