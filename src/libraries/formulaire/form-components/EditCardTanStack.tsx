'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import ButtonsGroup from '@codegouvfr/react-dsfr/ButtonsGroup'
import type { AnyFormApi } from '@tanstack/react-form'
import { useRouter } from 'next/navigation'
import type { ReactNode, Ref } from 'react'
import { Suspense, useState } from 'react'
import {
  useFocusALaFermeture,
  useFocusAuPremierChamp,
} from '@/libraries/ui/hooks'
import { Card } from '../../ui/components'
import { handleSubmit } from '../hooks/handle-submit'

const Edition = ({ children }: { children: ReactNode }) => (
  <div ref={useFocusAuPremierChamp(true)}>{children}</div>
)

type ProprietesDeLaCarte = {
  id?: string | undefined
  className?: string | undefined
  noBorder?: boolean | undefined
  contentSeparator?: boolean | undefined
  title: ReactNode
  titleAs?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | undefined
  description?: string | undefined
  edition: ReactNode
  view: ReactNode
  canEdit?: boolean | undefined
  isEmpty?: boolean | undefined
  emptyState?: ReactNode | undefined
  form: AnyFormApi
  isPending: boolean
  estEnregistree?: (() => boolean) | undefined
  noRefresh?: boolean | undefined
}

const boutonDeModification = ({
  ref,
  isEmpty,
  title,
  onClick,
}: {
  ref: Ref<HTMLButtonElement>
  isEmpty: boolean
  title: ReactNode
  onClick: () => void
}) => (
  <Button
    ref={ref}
    data-testid="edit-card-button"
    size="small"
    priority="tertiary no outline"
    iconId="fr-icon-edit-line"
    iconPosition="right"
    onClick={onClick}
  >
    {isEmpty ? 'Compléter' : 'Modifier'}
    <span className="fr-sr-only">&nbsp;: {title}</span>
  </Button>
)

const EditCardTanStack = ({
  id,
  className,
  noBorder,
  contentSeparator = true,
  title,
  titleAs: CardTitle = 'h3',
  description,
  edition,
  view,
  emptyState,
  canEdit = true,
  isEmpty = false,
  form,
  isPending,
  estEnregistree = () => true,
  noRefresh,
}: ProprietesDeLaCarte) => {
  const router = useRouter()
  const [editMode, setEditMode] = useState(false)
  const boutonModifier = useFocusALaFermeture<HTMLButtonElement>(editMode)

  return (
    <Card
      noBorder={noBorder}
      contentSeparator={contentSeparator}
      id={id}
      className={className}
      title={<CardTitle className="fr-h6 fr-mb-0">{title}</CardTitle>}
      action={
        !editMode &&
        canEdit &&
        boutonDeModification({
          ref: boutonModifier,
          isEmpty,
          title,
          onClick: () => setEditMode(true),
        })
      }
      description={description}
      titleAs="div"
    >
      {editMode && (
        <form
          noValidate
          onSubmit={async (e) => {
            await handleSubmit(form)(e)
            if (form.state.isValid && estEnregistree()) {
              setEditMode(false)
              if (!noRefresh) {
                router.refresh()
              }
            }
          }}
        >
          <Suspense>
            <Edition>{edition}</Edition>
          </Suspense>
          <ButtonsGroup
            inlineLayoutWhen="always"
            alignment="right"
            buttons={[
              {
                children: 'Annuler',
                type: 'button',
                priority: 'secondary',
                onClick: () => {
                  form.reset()
                  setEditMode(false)
                },
                disabled: isPending,
              },
              {
                children: 'Enregistrer',
                type: 'submit',
                disabled: isPending,
                nativeButtonProps: {
                  'data-testid': 'edit-card-save-button',
                },
              },
            ]}
          />
        </form>
      )}
      {!editMode && (isEmpty ? emptyState : view)}
    </Card>
  )
}

export default EditCardTanStack
