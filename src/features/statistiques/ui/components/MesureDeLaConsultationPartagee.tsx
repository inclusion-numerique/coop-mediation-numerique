'use client'

import { useEffect } from 'react'
import { type Mesurer, mesurer } from '@/libraries/nextjs/mesure'
import type { MesureDesStatistiques } from '../presenters/mesures-des-statistiques.presenter'

const mesurerLesStatistiques: Mesurer<MesureDesStatistiques> = mesurer

export const MesureDeLaConsultationPartagee = () => {
  useEffect(() => {
    mesurerLesStatistiques({ categorie: 'Statistics', action: 'shared_viewed' })
  }, [])

  return null
}
