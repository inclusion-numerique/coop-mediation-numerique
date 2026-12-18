'use client'

import Notice from '@codegouvfr/react-dsfr/Notice'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { inject } from '@/libraries/nextjs/injection'
import { createDynamicModal } from '@/libraries/ui/components'
import { createToast } from '@/libraries/ui/toast'
import { buttonLoadingClassname } from '@/libraries/ui/utils'
import type { TagAffiche } from '../../../../ui/presenters/tag-affiche.presenter'
import { SUPPRIMER_UN_TAG_ACTION_KEY } from '../../action/supprimer-un-tag.key'
import { SUPPRIMER_UN_TAG_ECHECS } from '../labels/supprimer-un-tag-echecs.labels'
import { texteDeSuppression } from '../presenters/suppression.presenter'

export const SuppressionDuTag = createDynamicModal<TagAffiche | null>({
  id: 'delete-tag-modal',
  isOpenedByDefault: false,
  initialState: null,
})

export const ModaleDeSuppression = () => {
  const tag = SuppressionDuTag.useState()
  const [enCours, setEnCours] = useState(false)
  const router = useRouter()

  const texte = tag === null ? null : texteDeSuppression(tag.portee, tag.nom)

  if (tag === null || texte === null) {
    return null
  }

  const supprimer = async () => {
    if (enCours) {
      return
    }

    setEnCours(true)
    const resultat = await inject(SUPPRIMER_UN_TAG_ACTION_KEY)({
      tagId: tag.id,
    })
    setEnCours(false)

    if (!resultat.success) {
      createToast({
        priority: 'error',
        message: SUPPRIMER_UN_TAG_ECHECS[resultat.error.code],
      })
      return
    }

    SuppressionDuTag.close()
    createToast({
      priority: 'success',
      message: `Le tag ${tag.nom} a bien été supprimé`,
    })
    router.refresh()
  }

  return (
    <SuppressionDuTag.Component
      title={texte.titre}
      buttons={[
        {
          children: 'Annuler',
          priority: 'secondary',
          disabled: enCours,
          type: 'button',
        },
        {
          children: 'Supprimer',
          ...buttonLoadingClassname(enCours),
          nativeButtonProps: { className: 'fr-btn--danger' },
          doClosesModal: false,
          onClick: supprimer,
        },
      ]}
    >
      <p>{texte.description}</p>
      <Notice
        severity="warning"
        title={
          <span className="fr-text-default--grey fr-text--regular fr-ml-2v">
            La suppression du tag est définitive.
          </span>
        }
      />
    </SuppressionDuTag.Component>
  )
}
