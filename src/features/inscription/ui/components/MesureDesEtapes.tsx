'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { type Mesurer, mesurer } from '@/libraries/nextjs/mesure'
import {
  etapeFranchie,
  type MesureDeLInscription,
  mesureDeLEtape,
} from '../presenters/etape-franchie.presenter'

const mesurerLInscription: Mesurer<MesureDeLInscription> = mesurer

export const MesureDesEtapes = () => {
  const courant = usePathname()
  const precedent = useRef(courant)

  useEffect(() => {
    const etape = etapeFranchie({ precedent: precedent.current, courant })
    precedent.current = courant
    if (etape !== null) {
      mesurerLInscription(mesureDeLEtape(etape))
    }
  }, [courant])

  return null
}
