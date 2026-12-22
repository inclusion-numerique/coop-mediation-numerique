'use client'

import type { SideMenuProps } from '@codegouvfr/react-dsfr/SideMenu'
import SideMenu from '@codegouvfr/react-dsfr/SideMenu'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

const ROLE_DE_NAVIGATION = { role: 'navigation' }

type Entree =
  | { readonly text: ReactNode; readonly href: string }
  | {
      readonly text: ReactNode
      readonly prefixe: string
      readonly items: readonly Entree[]
    }

const ENTREES: readonly Entree[] = [
  {
    text: (
      <>
        <span
          className="fr-icon-team-line fr-mr-1w fr-text--regular"
          aria-hidden
        />
        Utilisateurs
      </>
    ),
    href: '/administration/utilisateurs',
  },
  {
    text: (
      <>
        <span
          className="fr-icon-home-4-line fr-mr-1w fr-text--regular"
          aria-hidden
        />
        Lieux d’activité
      </>
    ),
    href: '/administration/lieux-activite',
  },
  {
    text: (
      <>
        <span
          className="fr-icon-building-line fr-mr-1w fr-text--regular"
          aria-hidden
        />
        Structures employeuses
      </>
    ),
    href: '/administration/structures-employeuses',
  },
  {
    text: (
      <>
        <span className="ri-spy-line fr-mr-1w fr-text--regular" />
        Usurpation
      </>
    ),
    href: '/administration/usurpation',
  },
  {
    text: (
      <>
        <span className="ri-key-2-line fr-mr-1w fr-text--regular" />
        Clients API
      </>
    ),
    href: '/administration/clients-api',
  },
  {
    text: (
      <>
        <span
          className="fr-icon-line-chart-line fr-mr-1w fr-text--regular"
          aria-hidden
        />
        Statistiques
      </>
    ),
    href: '/administration/statistiques',
  },
  {
    text: (
      <>
        <span
          className="ri-list-check-3 fr-mr-2v fr-text--regular"
          style={{ marginLeft: '-4px' }}
          aria-hidden
        />
        Fonctionnalités
      </>
    ),
    prefixe: '/administration/fonctionnalites',
    items: [
      {
        text: (
          <>
            <span className="ri-calendar-check-line fr-mr-1w fr-text--regular" />
            RDVSP
          </>
        ),
        href: '/administration/fonctionnalites/rdvsp',
      },
      {
        text: (
          <>
            <span className="ri-price-tag-3-line fr-mr-1w fr-text--regular" />
            Tags
          </>
        ),
        href: '/administration/fonctionnalites/tags',
      },
    ],
  },
  {
    text: (
      <>
        <span
          className="fr-icon-settings-5-line fr-mr-1w fr-text--regular"
          aria-hidden
        />
        Outils
      </>
    ),
    href: '/administration/outils',
  },
]

const avecEtat =
  (pathname: string | null) =>
  (entree: Entree): SideMenuProps.Item =>
    'href' in entree
      ? {
          text: entree.text,
          linkProps: { href: entree.href },
          isActive: pathname?.startsWith(entree.href) === true,
        }
      : {
          text: entree.text,
          isActive: pathname?.startsWith(entree.prefixe) === true,
          expandedByDefault: pathname?.startsWith(entree.prefixe) === true,
          items: entree.items.map(avecEtat(pathname)),
        }

const AdministrationSideMenu = () => {
  const items = ENTREES.map(avecEtat(usePathname()))

  return (
    <SideMenu
      {...ROLE_DE_NAVIGATION}
      title={
        <p className="fr-text-title--blue-france fr-h5 fr-mb-0">
          Administration
        </p>
      }
      classes={{
        item: 'menu-lateral-coop__element',
        root: 'menu-lateral-coop',
      }}
      items={items}
      burgerMenuButtonText="Menu Administration"
      sticky
      fullHeight
    />
  )
}

export default AdministrationSideMenu
