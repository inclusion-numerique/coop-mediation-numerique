'use client'

import { useRouter } from 'next/navigation'
import { useAppForm } from '@/libraries/formulaire/hooks'
import { inject } from '@/libraries/nextjs/injection'
import { createToast } from '@/libraries/ui/toast'
import type { TagAffiche } from '../../../../ui/presenters/tag-affiche.presenter'
import { FUSIONNER_UN_TAG_ACTION_KEY } from '../../action/fusionner-un-tag.key'
import type { DestinationAffichee } from '../../action/rechercher-des-destinations.key'
import { FUSIONNER_UN_TAG_ECHECS } from '../labels/fusionner-un-tag-echecs.labels'

export type TagAFusionner = {
  readonly tag: TagAffiche
  readonly accompagnements: number
}

export const useFormulaireDeFusion = (
  source: TagAFusionner,
  fermer: () => void,
) => {
  const router = useRouter()
  const valeursInitiales: { destination: DestinationAffichee | null } = {
    destination: null,
  }

  return useAppForm({
    defaultValues: valeursInitiales,
    onSubmit: async ({ value }) => {
      if (value.destination === null) {
        return
      }

      const resultat = await inject(FUSIONNER_UN_TAG_ACTION_KEY)({
        sourceId: source.tag.id,
        destinationId: value.destination.tag.id,
      })

      if (!resultat.success) {
        createToast({
          priority: 'error',
          message: FUSIONNER_UN_TAG_ECHECS[resultat.error.code],
        })
        return
      }

      fermer()
      createToast({
        priority: 'success',
        message: `Le tag "${source.tag.nom}" a bien été fusionné`,
      })
      router.refresh()
    },
  })
}
