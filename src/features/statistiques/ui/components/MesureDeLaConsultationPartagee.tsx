'use client'

import { useEffect } from 'react'
import { type Mesurer, mesurer } from '@/libraries/nextjs/mesure'
import {
  MESURE_DE_LA_CONSULTATION_PARTAGEE,
  type MesureDesStatistiques,
} from '../presenters/mesures-des-statistiques.presenter'

const mesurerLesStatistiques: Mesurer<MesureDesStatistiques> = mesurer

export const MesureDeLaConsultationPartagee = () => {
  useEffect(() => {
    mesurerLesStatistiques(MESURE_DE_LA_CONSULTATION_PARTAGEE)
  }, [])

  return null
}
