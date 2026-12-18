'use client'

import { useEffect, useRef } from 'react'

export const useFocusALaFermeture = <T extends HTMLElement>(
  ouvert: boolean,
) => {
  const declencheur = useRef<T>(null)
  const etaitOuvert = useRef(false)

  useEffect(() => {
    if (etaitOuvert.current && !ouvert) {
      declencheur.current?.focus()
    }
    etaitOuvert.current = ouvert
  }, [ouvert])

  return declencheur
}
