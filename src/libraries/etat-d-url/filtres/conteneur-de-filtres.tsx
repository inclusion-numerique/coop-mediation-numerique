'use client'

import type { ReactNode } from 'react'
import { Contexte, type Registre } from './registre-de-filtres'

export const ChampsDeFiltres = ({
  registre,
  children,
}: {
  registre: Registre
  children: ReactNode
}) => <Contexte.Provider value={registre}>{children}</Contexte.Provider>
