'use client'

import { useEffect, useRef } from 'react'
import { premierChamp } from './premier-champ'

export const useFocusAuPremierChamp = (actif: boolean) => {
  const conteneur = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (actif) {
      premierChamp(conteneur.current)?.focus()
    }
  }, [actif])

  return conteneur
}
