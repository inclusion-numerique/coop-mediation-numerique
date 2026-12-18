'use client'

import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { type ReactNode, useEffect, useState } from 'react'
import {
  RichTextFormLinkTooltip,
  RichTextFormMenuBar,
} from '@/libraries/ui/form'

// TipTap 3 a intégré `extension-link` à `StarterKit`. Déclarer les deux enregistrerait la
// marque `link` en double, ce que TipTap rejette au démarrage de l'éditeur — l'option se
// règle donc désormais depuis `StarterKit`.
const editorExtensions = [
  StarterKit.configure({ link: { openOnClick: false } }),
]

const attributsDeSaisie = ({
  libelle,
  descriptions,
  enErreur,
  desactive,
}: {
  libelle: string | undefined
  descriptions: readonly (string | undefined)[]
  enErreur: boolean
  desactive: boolean
}): Record<string, string> => {
  const decritPar = descriptions.filter((id) => id !== undefined).join(' ')

  return {
    role: 'textbox',
    'aria-multiline': 'true',
    'aria-disabled': String(desactive),
    'aria-invalid': String(enErreur),
    ...(libelle === undefined ? {} : { 'aria-labelledby': libelle }),
    ...(decritPar === '' ? {} : { 'aria-describedby': decritPar }),
  }
}

export type RichTextareaProps = {
  id: string
  label?: ReactNode | undefined
  erreur?: string | undefined
  hint?: ReactNode | undefined
  value?: string | undefined
  ariaDescribedBy?: string | undefined
  'data-testid'?: string | undefined
  disabled?: boolean | undefined
  className?: string | undefined
  onChange?: ((text: string) => void) | undefined
  onBlur?: ((text: string) => void) | undefined
}

const libelleDuChamp = (
  libelleId: string,
  label: ReactNode,
  hint: ReactNode,
) => (
  <div id={libelleId} className="fr-label fr-mb-1v fr-text--medium fr-mb-3v">
    {typeof label === 'string' ? <p className="fr-mb-0">{label}</p> : label}
    {hint && <p className="fr-mt-1v fr-mb-0 fr-hint-text">{hint}</p>}
  </div>
)

export const RichTextarea = ({
  id,
  label,
  erreur,
  hint,
  value,
  disabled = false,
  ariaDescribedBy,
  'data-testid': dataTestId,
  className,
  onChange,
  onBlur,
}: RichTextareaProps) => {
  const libelleId = `${id}-libelle`
  const erreurId = `${id}-erreur`

  const editor = useEditor({
    extensions: editorExtensions,
    editable: !disabled,
    editorProps: {
      attributes: attributsDeSaisie({
        libelle: label === undefined ? undefined : libelleId,
        descriptions: [
          ariaDescribedBy,
          erreur === undefined ? undefined : erreurId,
        ],
        enErreur: erreur !== undefined,
        desactive: disabled,
      }),
    },
    ...(value === undefined ? {} : { content: value }),
    immediatelyRender: false,
    onUpdate: (event) => {
      if (onChange) {
        onChange(event.editor.getHTML())
      }
    },
    onBlur: (event) => {
      if (onBlur) {
        onBlur(event.editor.getHTML())
      }
    },
  })

  useEffect(() => {
    editor?.setEditable(!disabled, false)
  }, [editor, disabled])

  const [hoveredLinkElement, setHoveredLinkElement] =
    useState<HTMLAnchorElement | null>(null)

  return (
    <div className={className}>
      {label && libelleDuChamp(libelleId, label, hint)}
      {editor ? (
        <div className="fr-position-relative">
          <RichTextFormMenuBar editor={editor} disabled={disabled} />
          <EditorContent
            editor={editor}
            className="texte-riche__saisie"
            id={id}
            onMouseOver={(event) => {
              if (event.target instanceof HTMLAnchorElement) {
                setHoveredLinkElement(event.target)
              }
            }}
            onMouseOut={(event) => {
              if (event.target instanceof HTMLAnchorElement) {
                setHoveredLinkElement(null)
              }
            }}
            data-testid={dataTestId}
          />
          <RichTextFormLinkTooltip element={hoveredLinkElement} />
        </div>
      ) : null}
      {erreur !== undefined && (
        <p id={erreurId} role="alert" className="fr-error-text">
          {erreur}
        </p>
      )}
    </div>
  )
}
