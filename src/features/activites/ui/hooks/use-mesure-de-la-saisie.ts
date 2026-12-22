'use client'

import { useEffect, useRef } from 'react'
import {
  dureeEnSecondes,
  type Mesurer,
  mesurer,
} from '@/libraries/nextjs/mesure'
import {
  type DetailsDeLEnregistrement,
  type MesureDeLaSaisie,
  mesureDAbandon,
  mesureDOuverture,
  mesuresDeLEnregistrement,
  type OrigineDeSaisie,
  type TypeDeSaisie,
} from '../presenters/saisie/mesures-de-la-saisie.presenter'

const mesurerLaSaisie: Mesurer<MesureDeLaSaisie> = mesurer

export const useMesureDeLaSaisie = ({
  type,
  origine,
}: {
  type: TypeDeSaisie
  origine: OrigineDeSaisie
}) => {
  const ouverture = useRef(0)
  const enregistree = useRef(false)

  useEffect(() => {
    ouverture.current = Date.now()
    enregistree.current = false
    mesurerLaSaisie(mesureDOuverture(type))
    return () => {
      if (enregistree.current) {
        return
      }
      mesurerLaSaisie(
        mesureDAbandon({
          type,
          duree: dureeEnSecondes({ debut: ouverture.current, fin: Date.now() }),
        }),
      )
    }
  }, [type])

  return (details: DetailsDeLEnregistrement): void => {
    enregistree.current = true
    mesuresDeLEnregistrement({
      type,
      origine,
      duree: dureeEnSecondes({ debut: ouverture.current, fin: Date.now() }),
      ...details,
    }).forEach(mesurerLaSaisie)
  }
}
