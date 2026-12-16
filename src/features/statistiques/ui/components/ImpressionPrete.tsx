'use client'

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react'

const ImpressionPreteContext = createContext<{
  readonly prete: boolean
  readonly signaler: () => void
}>({ prete: true, signaler: () => undefined })

export const ImpressionPreteProvider = ({
  requete,
  children,
}: {
  requete: string
  children: ReactNode
}) => {
  const [requetePrete, setRequetePrete] = useState<string | null>(null)
  const signaler = useCallback(() => setRequetePrete(requete), [requete])
  const prete = requetePrete === requete
  return (
    <ImpressionPreteContext.Provider value={{ prete, signaler }}>
      {children}
    </ImpressionPreteContext.Provider>
  )
}

export const ImpressionPrete = () => {
  const { signaler } = useContext(ImpressionPreteContext)
  useEffect(() => signaler(), [signaler])
  return null
}

export const useImpressionPrete = (): boolean =>
  useContext(ImpressionPreteContext).prete
