'use client'

import { useEffect } from 'react'
import {
  type MesureDesOutils,
  mesureDeLaConsultation,
} from '@/features/outils/ui/presenters/mesures-des-outils.presenter'
import { type Mesurer, mesurer } from '@/libraries/nextjs/mesure'

const mesurerLesOutils: Mesurer<MesureDesOutils> = mesurer

export const MesureDeLaConsultation = ({ slug }: { slug: string }) => {
  useEffect(() => {
    mesurerLesOutils(mesureDeLaConsultation(slug))
  }, [slug])

  return null
}
