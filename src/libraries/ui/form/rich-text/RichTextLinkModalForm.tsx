'use client'

import type { ModalProps } from '@codegouvfr/react-dsfr/Modal'
import { type FormEvent, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import z from 'zod'
import { useModalVisibility } from '@/libraries/ui/hooks'
import { Input } from '@/libraries/ui/primitives/form/Input'

import { RichTextLinkModal } from './rich-text-link-modal'

const RichTextLinkValidation = z.object({
  url: z
    .string({ error: 'Veuillez renseigner le lien' })
    .pipe(
      z.url(
        'Veuillez renseigner un lien valide, par exemple https://exemple.fr',
      ),
    ),
})
export type RichTextLink = z.infer<typeof RichTextLinkValidation>

const LIBELLES_DE_MODIFICATION = {
  title: 'Modifier le lien',
  cancelLabel: 'Supprimer le lien',
  confirmLabel: 'Modifier',
}

const LIBELLES_D_AJOUT = {
  title: 'Ajouter un lien',
  cancelLabel: 'Annuler',
  confirmLabel: 'Ajouter',
}

type ProprietesDuFormulaire = {
  onSubmit: (data: RichTextLink) => void
  onCancel?: (() => void) | undefined
  url?: string | undefined
}

const boutonsDuLien = (
  cancelLabel: string,
  confirmLabel: string,
  onCancel: (() => void) | undefined,
): NonNullable<ModalProps['buttons']> => [
  {
    title: cancelLabel,
    priority: 'secondary',
    doClosesModal: true,
    children: cancelLabel,
    type: 'button',
    ...(onCancel === undefined ? {} : { onClick: onCancel }),
  },
  {
    type: 'submit',
    priority: 'primary',
    title: confirmLabel,
    doClosesModal: false,
    children: confirmLabel,
  },
]

const RichTextLinkModalForm = ({
  onSubmit: onSubmitProperty,
  onCancel: onCancelProperty,
  url,
}: ProprietesDuFormulaire) => {
  const { title, cancelLabel, confirmLabel } = url
    ? LIBELLES_DE_MODIFICATION
    : LIBELLES_D_AJOUT

  const [saisie, setSaisie] = useState<string | undefined>(url)
  const [erreur, setErreur] = useState<string | undefined>(undefined)

  useModalVisibility(RichTextLinkModal.id, {
    onClosed: () => {
      setSaisie(undefined)
      setErreur(undefined)
    },
  })

  useEffect(() => {
    setSaisie(url)
    setErreur(undefined)
  }, [url])

  const soumettre = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    event.stopPropagation()
    const lien = RichTextLinkValidation.safeParse({ url: saisie })
    setErreur(lien.success ? undefined : lien.error.issues[0]?.message)
    if (lien.success) {
      onSubmitProperty(lien.data)
    }
  }

  return createPortal(
    <form noValidate onSubmit={soumettre}>
      <RichTextLinkModal.Component
        title={title}
        buttons={boutonsDuLien(cancelLabel, confirmLabel, onCancelProperty)}
      >
        <Input
          label="Copier le lien ici"
          state={erreur === undefined ? 'default' : 'error'}
          stateRelatedMessage={erreur}
          nativeInputProps={{
            name: 'url',
            placeholder: 'https://',
            value: saisie ?? '',
            onChange: (event) => setSaisie(event.target.value),
          }}
        />
      </RichTextLinkModal.Component>
    </form>,
    document.body,
  )
}

export default RichTextLinkModalForm
