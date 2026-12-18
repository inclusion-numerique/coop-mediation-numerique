import type { ReactNode } from 'react'

export const Attendue = async <T,>({
  donnee,
  rendu,
}: {
  donnee: Promise<T>
  rendu: (valeur: T) => ReactNode
}) => rendu(await donnee)
