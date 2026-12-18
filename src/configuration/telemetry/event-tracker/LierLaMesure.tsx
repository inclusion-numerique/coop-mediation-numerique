'use client'

import type { ReactNode } from 'react'
import { ClientBinder } from '@/libraries/nextjs/injection'
import { MESURER_KEY } from '@/libraries/nextjs/mesure'
import { mesurer } from './mesurer'

export const LierLaMesure = ({ children }: { children: ReactNode }) => (
  <ClientBinder bind={MESURER_KEY} to={mesurer}>
    {children}
  </ClientBinder>
)
