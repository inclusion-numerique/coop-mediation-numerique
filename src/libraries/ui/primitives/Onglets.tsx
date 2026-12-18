'use client'

import classNames from 'classnames'
import { Tabs } from 'radix-ui'
import type { FocusEvent, ReactNode } from 'react'

export type Onglet<T extends string> = { valeur: T; libelle: ReactNode }

export const Onglets = <T extends string>({
  valeur,
  onglets,
  onChange,
  className,
  children,
}: {
  valeur: T
  onglets: readonly Onglet<T>[]
  onChange: (valeur: T) => void
  className?: string | undefined
  children: ReactNode
}) => (
  <Tabs.Root
    value={valeur}
    onValueChange={(choisie) =>
      onglets
        .filter((onglet) => onglet.valeur === choisie)
        .map((onglet) => onChange(onglet.valeur))
    }
    {...(className === undefined ? {} : { className })}
  >
    {children}
  </Tabs.Root>
)

const rejoindreLOngletActif = ({
  target,
  currentTarget,
}: FocusEvent<HTMLDivElement>) => {
  if (target !== currentTarget) {
    return
  }
  currentTarget
    .querySelector<HTMLButtonElement>('[role="tab"][aria-selected="true"]')
    ?.focus()
}

export const ListeDOnglets = <T extends string>({
  libelle,
  onglets,
  petit = false,
  className,
}: {
  libelle: string
  onglets: readonly Onglet<T>[]
  petit?: boolean
  className?: string | undefined
}) => (
  <Tabs.List
    onFocus={rejoindreLOngletActif}
    aria-label={libelle}
    className={classNames(
      'onglets__liste',
      petit && 'onglets__liste--petite',
      className,
    )}
  >
    {onglets.map(({ valeur, libelle: texte }) => (
      <Tabs.Trigger key={valeur} value={valeur} className="onglets__onglet">
        {texte}
      </Tabs.Trigger>
    ))}
  </Tabs.List>
)

export const PanneauDOnglet = <T extends string>({
  valeur,
  libelle,
  className,
  children,
}: {
  valeur: T
  libelle: string
  className?: string | undefined
  children: ReactNode
}) => (
  <Tabs.Content
    value={valeur}
    aria-label={libelle}
    aria-labelledby={undefined}
    className={classNames('onglets__panneau', className)}
  >
    {children}
  </Tabs.Content>
)
