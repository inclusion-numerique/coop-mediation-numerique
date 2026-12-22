'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import type { PerimetrePartage } from '@/features/mediateurs/domain'
import { inject } from '@/libraries/nextjs/injection'
import { type Mesurer, mesurer } from '@/libraries/nextjs/mesure'
import { createToast } from '@/libraries/ui/toast'
import { REGLER_LE_PARTAGE_STATISTIQUES_ACTION_KEY } from '../../action/regler-le-partage-statistiques.key'
import { REGLER_LE_PARTAGE_STATISTIQUES_ECHECS } from '../labels/regler-le-partage-statistiques-echecs.labels'
import {
  type MesureDuPartage,
  mesureDuPartage,
} from '../presenters/mesure-du-partage.presenter'

const mesurerLePartage: Mesurer<MesureDuPartage> = mesurer

export const useBasculeDuPartage = (
  perimetre: PerimetrePartage,
  partage: boolean,
) => {
  const router = useRouter()
  const [enCours, demarrer] = useTransition()

  const basculer = () =>
    demarrer(async () => {
      const actif = !partage
      const resultat = await inject(REGLER_LE_PARTAGE_STATISTIQUES_ACTION_KEY)({
        actif,
        perimetre,
      })

      if (!resultat.success) {
        createToast({
          priority: 'error',
          message: REGLER_LE_PARTAGE_STATISTIQUES_ECHECS[resultat.error.code],
        })
        return
      }

      mesurerLePartage(mesureDuPartage(actif))
      router.refresh()

      createToast({
        priority: 'success',
        message: actif ? 'Lien de partage activé' : 'Lien de partage désactivé',
      })
    })

  return { enCours, basculer }
}
