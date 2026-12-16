'use client'

import MainNavigation from '@codegouvfr/react-dsfr/MainNavigation'
import type { Route } from 'next'
import { usePathname } from 'next/navigation'

export const NavigationPublique = ({
  accueil,
}: {
  accueil: { readonly libelle: string; readonly href: Route }
}) => {
  const pathname = usePathname()

  return (
    <MainNavigation
      id="navigation-publique"
      items={[
        {
          text: accueil.libelle,
          linkProps: { href: accueil.href },
          isActive: pathname === accueil.href,
        },
        {
          text: 'Statistiques',
          linkProps: { href: '/statistiques' },
          isActive: pathname?.startsWith('/statistiques') ?? false,
        },
        {
          text: 'Documentation de l’API',
          linkProps: { href: '/api/v1/documentation' },
          isActive: false,
        },
      ]}
    />
  )
}
