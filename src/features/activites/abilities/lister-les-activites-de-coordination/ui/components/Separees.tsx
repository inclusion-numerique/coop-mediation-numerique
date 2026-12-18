import type { ReactNode } from 'react'

export const Separees = ({
  elements,
  prefixe,
}: {
  elements: readonly string[]
  prefixe: ReactNode
}) =>
  elements.map((element) => (
    <span key={element}>
      {prefixe}
      {element}
    </span>
  ))
