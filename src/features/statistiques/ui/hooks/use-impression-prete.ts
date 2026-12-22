'use client'

import { createContext, useContext } from 'react'

export const ImpressionPreteContext = createContext<{
  readonly prete: boolean
  readonly signaler: () => void
}>({ prete: true, signaler: () => undefined })

export const useImpressionPrete = (): boolean =>
  useContext(ImpressionPreteContext).prete
