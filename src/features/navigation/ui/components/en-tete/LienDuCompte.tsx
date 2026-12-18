import type { Route } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'

const COULEUR_DE_L_ICONE = { color: 'var(--blue-france-sun-113-625)' }

export const LienDuCompte = ({
  className,
  href,
  icone,
  children,
}: {
  className: string
  href: Route
  icone: string
  children: ReactNode
}) => (
  <Link className={className} href={href} style={{ boxShadow: 'none' }}>
    <span className={icone} style={COULEUR_DE_L_ICONE} aria-hidden />
    {children}
  </Link>
)
