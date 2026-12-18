'use client'

import {
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react'
import { ImpressionPreteContext } from '../hooks/use-impression-prete'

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
