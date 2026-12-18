'use client'

import { type RefObject, useEffect } from 'react'

export const useFermetureAuClicExterieur = (
  buttonRef: RefObject<HTMLButtonElement | null>,
  collapseRef: RefObject<HTMLDivElement | null>,
) => {
  useEffect(() => {
    const fermerAuClicExterieur = (event: Event) => {
      if (!(event.target instanceof Node)) {
        return
      }
      if (collapseRef.current?.contains(event.target)) {
        return
      }
      if (event.target === buttonRef.current) {
        return
      }
      if (buttonRef.current?.getAttribute('aria-expanded') !== 'true') {
        return
      }
      buttonRef.current.click()
    }
    document.addEventListener('mousedown', fermerAuClicExterieur)
    document.addEventListener('touchstart', fermerAuClicExterieur)
    return () => {
      document.removeEventListener('mousedown', fermerAuClicExterieur)
      document.removeEventListener('touchstart', fermerAuClicExterieur)
    }
  }, [buttonRef, collapseRef])
}
