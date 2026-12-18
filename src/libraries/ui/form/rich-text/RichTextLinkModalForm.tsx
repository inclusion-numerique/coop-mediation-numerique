'use client'

import { createModal } from '@codegouvfr/react-dsfr/Modal'
import { type FormEvent, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import z from 'zod'
import { useModalVisibility } from '@/libraries/ui/hooks'
import { Input } from '@/libraries/ui/primitives/form/Input'

export const RichTextLinkModal = createModal({
  id: 'rich-input-form-link-config',
  isOpenedByDefault: false,
})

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

const RichTextLinkModalForm = ({
  onSubmit: onSubmitProperty,
  onCancel: onCancelProperty,
  url,
}: {
  onSubmit: (data: RichTextLink) => void
  onCancel?: (() => void) | undefined
  url?: string | undefined
}) => {
  const { title, cancelLabel, confirmLabel } = url
    ? {
        title: 'Modifier le lien',
        cancelLabel: 'Supprimer le lien',
        confirmLabel: 'Modifier',
      }
    : {
        title: 'Ajouter un lien',
        cancelLabel: 'Annuler',
        confirmLabel: 'Ajouter',
      }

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
        buttons={[
          {
            title: cancelLabel,
            priority: 'secondary',
            doClosesModal: true,
            children: cancelLabel,
            type: 'button',
            ...(onCancelProperty === undefined
              ? {}
              : { onClick: onCancelProperty }),
          },
          {
            type: 'submit',
            priority: 'primary',
            title: confirmLabel,
            doClosesModal: false,
            children: confirmLabel,
          },
        ]}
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
