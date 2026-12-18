'use client'

import { useEffect, useRef } from 'react'

type Ouvreurs = Readonly<Record<string, HTMLElement>>

const modaleDe = ({ target }: Event) =>
  target instanceof HTMLElement && target.matches('.fr-modal') ? target : null

const modalesOuvertes = () => [
  ...document.querySelectorAll<HTMLElement>('.fr-modal--opened'),
]

const avecOuvreur =
  (ouvreur: Element | null) =>
  (ouvreurs: Ouvreurs, modale: HTMLElement): Ouvreurs =>
    ouvreur instanceof HTMLElement &&
    ouvreur !== document.body &&
    !modale.contains(ouvreur)
      ? { ...ouvreurs, [modale.id]: ouvreur }
      : ouvreurs

const focusALaDerive = (modale: HTMLElement) =>
  document.activeElement === null ||
  document.activeElement === document.body ||
  modale.contains(document.activeElement)

export const RendreLeFocus = () => {
  const ouvreurs = useRef<Ouvreurs>({})

  useEffect(() => {
    const retenirLOuvreur = (event: Event) => {
      const modale = modaleDe(event)
      if (modale === null) {
        return
      }
      ouvreurs.current = avecOuvreur(document.activeElement)(
        ouvreurs.current,
        modale,
      )
    }

    const suivreLeFocus = ({ target }: FocusEvent) => {
      if (!(target instanceof Element)) {
        return
      }
      ouvreurs.current = modalesOuvertes().reduce(
        avecOuvreur(target),
        ouvreurs.current,
      )
    }

    const rendreLeFocus = (event: Event) => {
      const modale = modaleDe(event)
      if (modale === null) {
        return
      }
      requestAnimationFrame(() => {
        if (focusALaDerive(modale)) {
          ouvreurs.current[modale.id]?.focus()
        }
      })
    }

    document.addEventListener('dsfr.disclose', retenirLOuvreur, true)
    document.addEventListener('dsfr.conceal', rendreLeFocus, true)
    document.addEventListener('focusin', suivreLeFocus, true)
    return () => {
      document.removeEventListener('dsfr.disclose', retenirLOuvreur, true)
      document.removeEventListener('dsfr.conceal', rendreLeFocus, true)
      document.removeEventListener('focusin', suivreLeFocus, true)
    }
  }, [])

  return null
}
