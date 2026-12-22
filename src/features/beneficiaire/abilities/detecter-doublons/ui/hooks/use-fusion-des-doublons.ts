'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import type { BeneficiaireDoublon } from '@/features/beneficiaire/abilities/detecter-doublons/domain/beneficiaire-doublon'
import {
  type MesureDesBeneficiaires,
  mesureDeLaFusion,
} from '@/features/beneficiaire/ui/presenters/mesures-des-beneficiaires.presenter'
import { inject } from '@/libraries/nextjs/injection'
import { type Mesurer, mesurer } from '@/libraries/nextjs/mesure'
import { pluriel } from '@/libraries/pluriel'
import { createToast } from '@/libraries/ui/toast'
import { FUSIONNER_DES_BENEFICIAIRES_KEY } from '../../action/fusionner-des-beneficiaires.key'
import { FUSIONNER_BENEFICIAIRES_ECHECS } from '../labels/fusionner-beneficiaires-echecs.labels'
import type {
  FusionItemsState,
  FusionItemToKeep,
} from './use-selection-des-doublons'

const mesurerLesBeneficiaires: Mesurer<MesureDesBeneficiaires> = mesurer

const fusionDataFromFusionItems = ({
  duplicates,
  fusionItems,
}: {
  duplicates: BeneficiaireDoublon[]
  fusionItems: FusionItemsState
}): { sourceId: string; destinationId: string }[] =>
  [...fusionItems.entries()]
    .filter(([_, { selected }]) => selected)
    .map(([id, { keep }]) => ({
      id,
      keep,
      duplicate: duplicates.find((duplicate) => duplicate.id === id),
    }))
    .filter(
      (
        element,
      ): element is {
        id: string
        keep: FusionItemToKeep
        duplicate: BeneficiaireDoublon
      } => element.duplicate !== undefined,
    )
    .map(({ duplicate, keep }) => {
      if (keep === 'a') {
        return {
          destinationId: duplicate.a.id,
          sourceId: duplicate.b.id,
        }
      }

      return {
        destinationId: duplicate.b.id,
        sourceId: duplicate.a.id,
      }
    })

export const useFusionDesDoublons = (
  duplicates: BeneficiaireDoublon[],
  fusionItems: FusionItemsState,
) => {
  const [pending, setPending] = useState(false)
  const router = useRouter()

  const executeFusion = async () => {
    const fusionData = fusionDataFromFusionItems({
      duplicates,
      fusionItems,
    })

    setPending(true)
    const result = await inject(FUSIONNER_DES_BENEFICIAIRES_KEY)({
      fusions: fusionData,
    })

    if (!result.success) {
      setPending(false)
      createToast({
        priority: 'error',
        message: FUSIONNER_BENEFICIAIRES_ECHECS[result.error.code],
      })
      return
    }

    mesurerLesBeneficiaires(mesureDeLaFusion(fusionData.length))
    createToast({
      priority: 'success',
      message: `${fusionData.length} ${pluriel(fusionData.length, 'doublon fusionné', 'doublons fusionnés')}`,
    })

    router.push(`/coop/mes-beneficiaires`)
  }

  return { pending, executeFusion }
}
