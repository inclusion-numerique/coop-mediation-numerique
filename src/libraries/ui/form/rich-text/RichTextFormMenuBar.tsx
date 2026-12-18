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

type ChaineDeCommandes = ReturnType<ReturnType<Editor['chain']>['focus']>

type MiseEnForme = {
  title: string
  icon: string
  commande: (chaine: ChaineDeCommandes) => ChaineDeCommandes
  actif: keyof ReturnType<typeof etatDeLaBarre>
}

const NIVEAU_DU_TITRE_1 = 2
const NIVEAU_DU_TITRE_2 = 3
const NIVEAU_DU_TITRE_3 = 4

const GROUPES_DE_MISE_EN_FORME: readonly (readonly MiseEnForme[])[] = [
  [
    {
      title: 'Titre 1',
      icon: 'fr-icon-h-1',
      commande: (chaine) => chaine.toggleHeading({ level: NIVEAU_DU_TITRE_1 }),
      actif: 'titre1',
    },
    {
      title: 'Titre 2',
      icon: 'fr-icon-h-2',
      commande: (chaine) => chaine.toggleHeading({ level: NIVEAU_DU_TITRE_2 }),
      actif: 'titre2',
    },
    {
      title: 'Titre 3',
      icon: 'fr-icon-h-3',
      commande: (chaine) => chaine.toggleHeading({ level: NIVEAU_DU_TITRE_3 }),
      actif: 'titre3',
    },
  ],
  [
    {
      title: 'Gras',
      icon: 'fr-icon-bold',
      commande: (chaine) => chaine.toggleBold(),
      actif: 'gras',
    },
    {
      title: 'Italique',
      icon: 'fr-icon-italic',
      commande: (chaine) => chaine.toggleItalic(),
      actif: 'italique',
    },
  ],
  [
    {
      title: 'Liste ordonnée',
      icon: 'fr-icon-list-ordered',
      commande: (chaine) => chaine.toggleOrderedList(),
      actif: 'listeOrdonnee',
    },
    {
      title: 'Liste non ordonnée',
      icon: 'fr-icon-list-unordered',
      commande: (chaine) => chaine.toggleBulletList(),
      actif: 'listeNonOrdonnee',
    },
  ],
]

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
        {GROUPES_DE_MISE_EN_FORME.flatMap((groupe, rang) => [
          ...(rang > 0
            ? [
                <div
                  className="texte-riche__separateur"
                  key={`avant-${groupe[0]?.title}`}
                />,
              ]
            : []),
          ...groupe.map(({ title, icon, commande, actif }) => (
            <MenuButton
              key={title}
              title={title}
              icon={icon}
              onClick={() => {
                commande(editor.chain().focus()).run()
              }}
              disabled={disabled}
              active={etat[actif]}
            />
          )),
        ])}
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
