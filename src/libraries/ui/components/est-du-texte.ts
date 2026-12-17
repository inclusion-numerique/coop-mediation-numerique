import { Children, type ReactNode } from 'react'

export const estDuTexte = (contenu: ReactNode): boolean =>
  Children.toArray(contenu).every(
    (noeud) => typeof noeud === 'string' || typeof noeud === 'number',
  )
