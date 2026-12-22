'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import type { AnalyseResponse } from '@/features/beneficiaire/abilities/importer-beneficiaires/domain/analyse-de-l-import'
import {
  type MesureDesBeneficiaires,
  mesuresDeLImport,
} from '@/features/beneficiaire/ui/presenters/mesures-des-beneficiaires.presenter'
import {
  avecRepliReseau,
  ECHECS_TRANSVERSES,
  type ServerActionResult,
} from '@/libraries/nextjs'
import { type Mesurer, mesurer } from '@/libraries/nextjs/mesure'
import { pluriel } from '@/libraries/pluriel'
import { createToast } from '@/libraries/ui/toast'

const mesurerLesBeneficiaires: Mesurer<MesureDesBeneficiaires> = mesurer

export type ImporterBeneficiaires = (
  analysis: AnalyseResponse['analysis'],
) => Promise<ServerActionResult<{ importes: number }>>

export const useConfirmationDeLImport = (
  importer: ImporterBeneficiaires,
  analysisResponse: AnalyseResponse | null | undefined,
) => {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  const onConfirm = async () => {
    if (analysisResponse === undefined || analysisResponse === null) {
      return
    }
    setPending(true)
    const result = await avecRepliReseau(importer)(analysisResponse.analysis)

    if (!result.success) {
      setPending(false)
      createToast({
        priority: 'error',
        message: ECHECS_TRANSVERSES[result.error.code],
      })
      return
    }

    const { rows } = analysisResponse.analysis
    mesuresDeLImport({
      lignes: rows.length,
      refusees: rows.filter((row) => row.errors).length,
    }).forEach(mesurerLesBeneficiaires)
    createToast({
      priority: 'success',
      message: `${result.data.importes} ${pluriel(
        result.data.importes,
        'bénéficiaire importé',
        'bénéficiaires importés',
      )}`,
    })
    router.push(`/coop/mes-beneficiaires`)
  }

  return { pending, onConfirm }
}
