'use client'

import { useEffect } from 'react'
import { type Mesurer, mesurer } from '@/libraries/nextjs/mesure'
import {
  type MesureDeRdvsp,
  mesureDuCompte,
} from '../presenters/mesures-de-rdvsp.presenter'

const mesurerRdvsp: Mesurer<MesureDeRdvsp> = mesurer

export const MesureDeLaConnexion = () => {
  useEffect(() => {
    mesurerRdvsp(mesureDuCompte(true))
  }, [])

  return null
}
