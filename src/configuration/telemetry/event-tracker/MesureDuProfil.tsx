'use client'

import { type ReactNode, useEffect } from 'react'
import { commandeDuProfil, type ProfilMesure } from './profil-mesure'

export const MesureDuProfil = ({
  profil,
  children,
}: {
  profil: ProfilMesure | null
  children: ReactNode
}) => {
  useEffect(() => {
    if (profil !== null) {
      window._paq?.push([...commandeDuProfil(profil)])
    }
  }, [profil])

  return children
}
