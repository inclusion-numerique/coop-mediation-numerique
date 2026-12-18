import Link, { type LinkProps } from 'next/link'
import type { ReactNode } from 'react'

const COULEUR_DE_L_ICONE = { color: 'var(--blue-france-sun-113-625)' }

export const LienDuCompte = <R,>({
  className,
  href,
  icone,
  children,
}: {
  className: string
  href: LinkProps<R>['href']
  icone: string
  children: ReactNode
}) => (
  <Link className={className} href={href} style={{ boxShadow: 'none' }}>
    <span className={icone} style={COULEUR_DE_L_ICONE} aria-hidden />
    {children}
  </Link>
)
