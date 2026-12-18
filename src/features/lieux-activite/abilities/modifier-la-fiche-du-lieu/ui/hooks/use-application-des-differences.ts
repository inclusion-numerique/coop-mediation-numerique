'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { inject } from '@/libraries/nextjs/injection'
import { createToast } from '@/libraries/ui/toast'
import { APPLIQUER_LES_DIFFERENCES_ACTION_KEY } from '../../action/appliquer-les-differences.key'
import { OrigineDuChoix } from '../../domain'
import { APPLIQUER_LES_DIFFERENCES_ECHECS } from '../labels/appliquer-les-differences-echecs.labels'
import type { DifferenceAffichee } from '../presenters/reprise-externe.presenter'

const REGISTRE = OrigineDuChoix('registre')

export const useApplicationDesDifferences = ({
  lieuId,
  differences,
  fermer,
}: {
  lieuId: string
  differences: readonly DifferenceAffichee[]
  fermer: () => void
}) => {
  const router = useRouter()
  const [choix, setChoix] = useState<Record<string, OrigineDuChoix>>({})
  const [enCours, setEnCours] = useState(false)

  const origineDe = (champ: string): OrigineDuChoix => choix[champ] ?? REGISTRE

  const choisir = (champ: string) => (origine: OrigineDuChoix) =>
    setChoix((precedents) => ({ ...precedents, [champ]: origine }))

  const appliquer = async () => {
    setEnCours(true)

    try {
      const resultat = await inject(APPLIQUER_LES_DIFFERENCES_ACTION_KEY)({
        id: lieuId,
        choix: Object.fromEntries(
          differences
            .filter(({ aTrancher }) => aTrancher)
            .map(({ champ }) => [champ, origineDe(champ)]),
        ),
      })

      if (!resultat.success) {
        createToast({
          priority: 'error',
          message: APPLIQUER_LES_DIFFERENCES_ECHECS[resultat.error.code],
        })
        return
      }

      createToast({
        priority: 'success',
        message: 'La fiche a été mise à jour',
      })
      router.refresh()
    } finally {
      setEnCours(false)
      fermer()
    }
  }

  return { origineDe, choisir, enCours, appliquer }
}
